#pragma once
#include <d2d1.h>
#include <d2d1helper.h>
#include <vector>
#include <cmath>
#include <algorithm>
#include <cstdlib>
#include "FFT.h"

#pragma comment(lib, "d2d1.lib")

enum class VizMode {
    BarSpectrum = 0,
    CircularSpectrum = 1,
    FlameEffect = 2,
    Count = 3
};

struct Particle {
    float x, y;
    float vx, vy;
    float life;
    float maxLife;
    float size;
};

class Renderer {
public:
    Renderer() = default;
    ~Renderer() { cleanup(); }

    bool init(HWND hwnd, int width, int height) {
        hwnd_ = hwnd;
        width_ = width;
        height_ = height;

        HRESULT hr = D2D1CreateFactory(D2D1_FACTORY_TYPE_SINGLE_THREADED, &factory_);
        if (FAILED(hr)) return false;

        if (!createRenderTarget()) return false;
        createBrushes();

        smoothed_.assign(NUM_BANDS, 0.0f);
        return true;
    }

    void resize(int width, int height) {
        width_ = width;
        height_ = height;
        if (rt_) {
            rt_->Resize(D2D1::SizeU(width, height));
        }
        if (bgBrush_) {
            bgBrush_->Release();
            bgBrush_ = nullptr;
        }
        if (bgStops_) {
            bgStops_->Release();
            bgStops_ = nullptr;
        }
        createBgBrush();
    }

    void render(const float* rawSamples, int sampleCount, VizMode mode, float dt) {
        if (!rt_) return;

        std::vector<float> magnitudes;
        fft::magnitudeSpectrum(rawSamples, sampleCount, magnitudes);

        mapToBands(magnitudes);
        smoothBands();

        rt_->BeginDraw();
        drawBackground();

        switch (mode) {
        case VizMode::BarSpectrum:
            drawBarSpectrum();
            break;
        case VizMode::CircularSpectrum:
            drawCircularSpectrum();
            break;
        case VizMode::FlameEffect:
            drawFlameEffect(dt);
            break;
        default:
            drawBarSpectrum();
            break;
        }

        HRESULT hr = rt_->EndDraw();
        if (hr == D2DERR_RECREATE_TARGET) {
            releaseResources();
            createRenderTarget();
            createBrushes();
        }
    }

    void cleanup() {
        releaseResources();
        if (factory_) { factory_->Release(); factory_ = nullptr; }
    }

private:
    static constexpr int NUM_BANDS = 64;
    static constexpr int MAX_PARTICLES = 3000;
    static constexpr float PI = 3.14159265358979323846f;

    bool createRenderTarget() {
        D2D1_SIZE_U size = D2D1::SizeU(width_, height_);
        HRESULT hr = factory_->CreateHwndRenderTarget(
            D2D1::RenderTargetProperties(),
            D2D1::HwndRenderTargetProperties(hwnd_, size),
            &rt_);
        return SUCCEEDED(hr);
    }

    void createBrushes() {
        if (!rt_) return;
        rt_->CreateSolidColorBrush(D2D1::ColorF(1, 1, 1, 1), &dynBrush_);
        createBgBrush();
    }

    void createBgBrush() {
        if (!rt_) return;
        D2D1_GRADIENT_STOP stops[2];
        stops[0].color = D2D1::ColorF(0.0f, 0.0f, 0.06f, 1.0f);
        stops[0].position = 0.0f;
        stops[1].color = D2D1::ColorF(0.0f, 0.0f, 0.02f, 1.0f);
        stops[1].position = 1.0f;
        rt_->CreateGradientStopCollection(stops, 2, &bgStops_);
        rt_->CreateLinearGradientBrush(
            D2D1::LinearGradientBrushProperties(
                D2D1::Point2F(0, 0),
                D2D1::Point2F(0, static_cast<float>(height_))),
            bgStops_, &bgBrush_);
    }

    void releaseResources() {
        if (bgBrush_) { bgBrush_->Release(); bgBrush_ = nullptr; }
        if (bgStops_) { bgStops_->Release(); bgStops_ = nullptr; }
        if (dynBrush_) { dynBrush_->Release(); dynBrush_ = nullptr; }
        if (rt_) { rt_->Release(); rt_ = nullptr; }
    }

    void mapToBands(const std::vector<float>& magnitudes) {
        int half = static_cast<int>(magnitudes.size());
        if (half <= 0) {
            bands_.assign(NUM_BANDS, 0.0f);
            return;
        }

        for (int i = 0; i < NUM_BANDS; i++) {
            float f0 = static_cast<float>(i) / NUM_BANDS;
            float f1 = static_cast<float>(i + 1) / NUM_BANDS;
            int startBin = static_cast<int>(std::pow(static_cast<float>(half), f0));
            int endBin = static_cast<int>(std::pow(static_cast<float>(half), f1)) + 1;
            startBin = (std::max)(0, (std::min)(startBin, half - 1));
            endBin = (std::max)(0, (std::min)(endBin, half - 1));

            float sum = 0;
            int count = 0;
            for (int b = startBin; b <= endBin; b++) {
                sum += magnitudes[b];
                count++;
            }
            bands_[i] = count > 0 ? sum / static_cast<float>(count) : 0.0f;
        }

        float maxVal = *std::max_element(bands_.begin(), bands_.end());
        if (maxVal > 0.0001f) {
            for (int i = 0; i < NUM_BANDS; i++) {
                bands_[i] = (std::min)(1.0f, bands_[i] / maxVal * 2.5f);
            }
        }
    }

    void smoothBands() {
        for (int i = 0; i < NUM_BANDS; i++) {
            smoothed_[i] = (std::max)(bands_[i], smoothed_[i] * 0.87f);
        }
    }

    void drawBackground() {
        if (bgBrush_) {
            rt_->FillRectangle(
                D2D1::RectF(0, 0, static_cast<float>(width_), static_cast<float>(height_)),
                bgBrush_);
        }
    }

    void drawBarSpectrum() {
        float totalW = static_cast<float>(width_);
        float totalH = static_cast<float>(height_);
        float barW = totalW / NUM_BANDS;
        float maxH = totalH * 0.82f;
        float gap = barW * 0.15f;

        for (int i = 0; i < NUM_BANDS; i++) {
            float val = smoothed_[i];
            float barH = val * maxH;
            if (barH < 1.0f) continue;

            float x = i * barW + gap;
            float w = barW - gap * 2;
            float y = totalH - barH;

            float t = val;
            float r = t * 0.2f + 0.1f * (1.0f - t);
            float g = t * 0.8f + 0.2f * (1.0f - t);
            float b = t * 1.0f + 0.8f * (1.0f - t);
            dynBrush_->SetColor(D2D1::ColorF(r, g, b, 0.9f));

            D2D1_RECT_F rect = D2D1::RectF(x, y, x + w, totalH);
            rt_->FillRectangle(rect, dynBrush_);

            dynBrush_->SetColor(D2D1::ColorF(r, g, b, 0.25f));
            D2D1_RECT_F refl = D2D1::RectF(x, totalH, x + w, totalH + barH * 0.2f);
            rt_->FillRectangle(refl, dynBrush_);
        }
    }

    void drawCircularSpectrum() {
        float cx = static_cast<float>(width_) / 2.0f;
        float cy = static_cast<float>(height_) / 2.0f;
        float minDim = (std::min)(cx, cy);
        float innerR = minDim * 0.18f;
        float maxLen = minDim * 0.65f;

        dynBrush_->SetColor(D2D1::ColorF(0.3f, 0.3f, 0.5f, 0.3f));
        rt_->FillEllipse(D2D1::Ellipse(D2D1::Point2F(cx, cy), innerR, innerR), dynBrush_);

        for (int i = 0; i < NUM_BANDS; i++) {
            float angle = static_cast<float>(i) / NUM_BANDS * 2.0f * PI - PI / 2.0f;
            float barLen = smoothed_[i] * maxLen;
            if (barLen < 1.0f) continue;

            float x1 = cx + innerR * std::cos(angle);
            float y1 = cy + innerR * std::sin(angle);
            float x2 = cx + (innerR + barLen) * std::cos(angle);
            float y2 = cy + (innerR + barLen) * std::sin(angle);

            float hue = static_cast<float>(i) / NUM_BANDS;
            D2D1_COLOR_F color = hsvToRgb(hue, 0.9f, 1.0f);
            color.a = 0.85f;
            dynBrush_->SetColor(color);

            rt_->DrawLine(
                D2D1::Point2F(x1, y1),
                D2D1::Point2F(x2, y2),
                dynBrush_, 3.0f);

            color.a = 0.15f;
            dynBrush_->SetColor(color);
            rt_->FillEllipse(
                D2D1::Ellipse(D2D1::Point2F(x2, y2), 6.0f, 6.0f),
                dynBrush_);
        }

        dynBrush_->SetColor(D2D1::ColorF(0.5f, 0.5f, 0.8f, 0.15f));
        rt_->DrawEllipse(
            D2D1::Ellipse(D2D1::Point2F(cx, cy), innerR, innerR),
            dynBrush_, 1.5f);
    }

    void drawFlameEffect(float dt) {
        spawnParticles();
        updateParticles(dt);
        drawParticles();
    }

    void spawnParticles() {
        float bandW = static_cast<float>(width_) / NUM_BANDS;
        for (int i = 0; i < NUM_BANDS; i++) {
            float val = smoothed_[i];
            if (val < 0.04f) continue;

            int count = static_cast<int>(val * 4.0f);
            for (int c = 0; c < count; c++) {
                if (static_cast<int>(particles_.size()) >= MAX_PARTICLES) break;

                Particle p;
                p.x = (i + 0.5f) * bandW + static_cast<float>((rand() % 30) - 15);
                p.y = static_cast<float>(height_) + static_cast<float>(rand() % 10);
                p.vx = static_cast<float>((rand() % 50) - 25);
                p.vy = -(80.0f + val * 350.0f + static_cast<float>(rand() % 80));
                p.life = 1.0f;
                p.maxLife = 0.6f + static_cast<float>(rand() % 100) / 100.0f * 1.4f;
                p.size = 1.5f + val * 5.0f;
                particles_.push_back(p);
            }
        }
    }

    void updateParticles(float dt) {
        for (auto& p : particles_) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy *= 0.995f;
            p.vx += static_cast<float>((rand() % 20) - 10) * dt;
            p.life -= dt / p.maxLife;
        }

        particles_.erase(
            std::remove_if(particles_.begin(), particles_.end(),
                [](const Particle& p) { return p.life <= 0.0f; }),
            particles_.end());
    }

    void drawParticles() {
        for (const auto& p : particles_) {
            float t = 1.0f - p.life;
            float r, g, b;

            if (t < 0.3f) {
                r = 1.0f;
                g = 0.9f - t * 2.0f;
                b = 0.3f - t;
            } else if (t < 0.7f) {
                float s = (t - 0.3f) / 0.4f;
                r = 1.0f;
                g = 0.3f * (1.0f - s);
                b = 0.0f;
            } else {
                float s = (t - 0.7f) / 0.3f;
                r = 1.0f - s * 0.6f;
                g = 0.0f;
                b = 0.0f;
            }

            float alpha = p.life * 0.75f;

            dynBrush_->SetColor(D2D1::ColorF(r, g, b, alpha * 0.25f));
            rt_->FillEllipse(
                D2D1::Ellipse(D2D1::Point2F(p.x, p.y), p.size * 2.5f, p.size * 2.5f),
                dynBrush_);

            dynBrush_->SetColor(D2D1::ColorF(r, g, b, alpha));
            rt_->FillEllipse(
                D2D1::Ellipse(D2D1::Point2F(p.x, p.y), p.size, p.size),
                dynBrush_);
        }
    }

    static D2D1_COLOR_F hsvToRgb(float h, float s, float v) {
        float c = v * s;
        float x = c * (1.0f - std::abs(std::fmod(h * 6.0f, 2.0f) - 1.0f));
        float m = v - c;
        float r = 0, g = 0, b = 0;
        int sector = static_cast<int>(h * 6.0f) % 6;
        switch (sector) {
        case 0: r = c; g = x; break;
        case 1: r = x; g = c; break;
        case 2: g = c; b = x; break;
        case 3: g = x; b = c; break;
        case 4: r = x; b = c; break;
        default: r = c; b = x; break;
        }
        return D2D1::ColorF(r + m, g + m, b + m, 1.0f);
    }

    HWND hwnd_ = nullptr;
    ID2D1Factory* factory_ = nullptr;
    ID2D1HwndRenderTarget* rt_ = nullptr;
    ID2D1SolidColorBrush* dynBrush_ = nullptr;
    ID2D1LinearGradientBrush* bgBrush_ = nullptr;
    ID2D1GradientStopCollection* bgStops_ = nullptr;

    int width_ = 0;
    int height_ = 0;

    std::vector<float> bands_ = std::vector<float>(NUM_BANDS, 0.0f);
    std::vector<float> smoothed_ = std::vector<float>(NUM_BANDS, 0.0f);
    std::vector<Particle> particles_;
};
