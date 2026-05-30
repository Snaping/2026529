#pragma once
#include <windows.h>
#include <mmdeviceapi.h>
#include <audioclient.h>
#include <vector>
#include <thread>
#include <mutex>
#include <atomic>

class AudioCapture {
public:
    AudioCapture() = default;
    ~AudioCapture() { stop(); }

    bool start() {
        HRESULT hr = CoInitializeEx(nullptr, COINIT_MULTITHREADED);
        if (FAILED(hr) && hr != RPC_E_CHANGED_MODE) return false;

        IMMDeviceEnumerator* enumerator = nullptr;
        hr = CoCreateInstance(__uuidof(MMDeviceEnumerator), nullptr,
            CLSCTX_ALL, __uuidof(IMMDeviceEnumerator), (void**)&enumerator);
        if (FAILED(hr)) return false;

        IMMDevice* device = nullptr;
        hr = enumerator->GetDefaultAudioEndpoint(eRender, eConsole, &device);
        enumerator->Release();
        if (FAILED(hr)) return false;

        IAudioClient* audioClient = nullptr;
        hr = device->Activate(__uuidof(IAudioClient), CLSCTX_ALL,
            nullptr, (void**)&audioClient);
        device->Release();
        if (FAILED(hr)) return false;

        WAVEFORMATEX* format = nullptr;
        hr = audioClient->GetMixFormat(&format);
        if (FAILED(hr)) { audioClient->Release(); return false; }

        REFERENCE_TIME duration = 10000000;
        hr = audioClient->Initialize(AUDCLNT_SHAREMODE_SHARED,
            AUDCLNT_STREAMFLAGS_LOOPBACK, duration, 0, format, nullptr);
        if (FAILED(hr)) {
            CoTaskMemFree(format);
            audioClient->Release();
            return false;
        }

        IAudioCaptureClient* captureClient = nullptr;
        hr = audioClient->GetService(__uuidof(IAudioCaptureClient),
            (void**)&captureClient);
        if (FAILED(hr)) {
            CoTaskMemFree(format);
            audioClient->Release();
            return false;
        }

        hr = audioClient->Start();
        if (FAILED(hr)) {
            CoTaskMemFree(format);
            captureClient->Release();
            audioClient->Release();
            return false;
        }

        sampleRate_ = format->nSamplesPerSec;
        channels_ = format->nChannels;
        bitsPerSample_ = format->wBitsPerSample;
        blockAlign_ = format->nBlockAlign;
        CoTaskMemFree(format);

        audioClient_ = audioClient;
        captureClient_ = captureClient;
        running_ = true;
        thread_ = std::thread(&AudioCapture::captureLoop, this);

        return true;
    }

    void stop() {
        running_ = false;
        if (thread_.joinable()) thread_.join();
        if (captureClient_) { captureClient_->Release(); captureClient_ = nullptr; }
        if (audioClient_) { audioClient_->Stop(); audioClient_->Release(); audioClient_ = nullptr; }
    }

    int getLatestSamples(float* out, int outSize) {
        std::lock_guard<std::mutex> lock(mutex_);
        int available = static_cast<int>(ringCount_);
        if (available <= 0) return 0;

        int copyCount = (std::min)(available, outSize);
        int readStart = static_cast<int>(ringWritePos_) - copyCount;
        if (readStart < 0) readStart += RING_SIZE;

        for (int i = 0; i < copyCount; i++) {
            int idx = (readStart + i) % RING_SIZE;
            out[i] = ringBuffer_[idx];
        }
        return copyCount;
    }

    int getSampleRate() const { return sampleRate_; }
    int getChannels() const { return channels_; }

private:
    static constexpr int RING_SIZE = 16384;

    void captureLoop() {
        UINT32 packetLength = 0;

        while (running_) {
            HRESULT hr = captureClient_->GetNextPacketSize(&packetLength);
            if (FAILED(hr)) { Sleep(10); continue; }

            while (packetLength > 0) {
                BYTE* data = nullptr;
                UINT32 numFrames = 0;
                DWORD flags = 0;

                hr = captureClient_->GetBuffer(&data, &numFrames, &flags, nullptr, nullptr);
                if (FAILED(hr)) break;

                if (data && numFrames > 0) {
                    std::lock_guard<std::mutex> lock(mutex_);
                    convertAndStore(data, numFrames, flags);
                }

                captureClient_->ReleaseBuffer(numFrames);
                hr = captureClient_->GetNextPacketSize(&packetLength);
                if (FAILED(hr)) break;
            }

            Sleep(5);
        }
    }

    void convertAndStore(const BYTE* data, UINT32 numFrames, DWORD flags) {
        bool silent = (flags & AUDCLNT_BUFFERFLAGS_SILENT) != 0;

        for (UINT32 f = 0; f < numFrames; f++) {
            float sample = 0.0f;
            if (!silent) {
                for (int c = 0; c < channels_; c++) {
                    float ch = 0.0f;
                    if (bitsPerSample_ == 32 && blockAlign_ == channels_ * 4) {
                        ch = reinterpret_cast<const float*>(data)[f * channels_ + c];
                    } else if (bitsPerSample_ == 16) {
                        int16_t v = reinterpret_cast<const int16_t*>(data)[f * channels_ + c];
                        ch = static_cast<float>(v) / 32768.0f;
                    } else if (bitsPerSample_ == 24) {
                        int offset = (f * channels_ + c) * 3;
                        int32_t v = (data[offset] << 8) | (data[offset + 1] << 16) | (data[offset + 2] << 24);
                        ch = static_cast<float>(v >> 8) / 8388608.0f;
                    }
                    sample += ch;
                }
                sample /= static_cast<float>(channels_);
            }

            ringBuffer_[ringWritePos_] = sample;
            ringWritePos_ = (ringWritePos_ + 1) % RING_SIZE;
            if (ringCount_ < RING_SIZE) ringCount_++;
        }
    }

    IAudioClient* audioClient_ = nullptr;
    IAudioCaptureClient* captureClient_ = nullptr;
    std::thread thread_;
    std::mutex mutex_;
    std::atomic<bool> running_{false};

    float ringBuffer_[RING_SIZE] = {};
    int ringWritePos_ = 0;
    int ringCount_ = 0;

    int sampleRate_ = 44100;
    int channels_ = 2;
    int bitsPerSample_ = 32;
    int blockAlign_ = 8;
};
