#pragma once
#include <cmath>
#include <vector>
#include <complex>
#include <algorithm>

namespace fft {

inline void compute(std::vector<std::complex<float>>& data) {
    const int n = static_cast<int>(data.size());
    if (n <= 1) return;

    for (int i = 1, j = 0; i < n; i++) {
        int bit = n >> 1;
        for (; j & bit; bit >>= 1)
            j ^= bit;
        j ^= bit;
        if (i < j)
            std::swap(data[i], data[j]);
    }

    for (int len = 2; len <= n; len <<= 1) {
        float angle = -2.0f * 3.14159265358979323846f / static_cast<float>(len);
        std::complex<float> wn(std::cos(angle), std::sin(angle));
        for (int i = 0; i < n; i += len) {
            std::complex<float> w(1.0f);
            for (int j = 0; j < len / 2; j++) {
                auto u = data[i + j];
                auto v = data[i + j + len / 2] * w;
                data[i + j] = u + v;
                data[i + j + len / 2] = u - v;
                w *= wn;
            }
        }
    }
}

inline void magnitudeSpectrum(const float* samples, int sampleCount, std::vector<float>& magnitudes) {
    int n = 1;
    while (n < sampleCount) n <<= 1;

    std::vector<std::complex<float>> data(n);
    for (int i = 0; i < sampleCount && i < n; i++)
        data[i] = std::complex<float>(samples[i], 0.0f);

    for (int i = 0; i < sampleCount && i < n; i++) {
        float w = 0.5f * (1.0f - std::cos(2.0f * 3.14159265358979323846f * i / static_cast<float>(sampleCount - 1)));
        data[i] *= w;
    }

    compute(data);

    int half = n / 2;
    magnitudes.resize(half);
    for (int i = 0; i < half; i++)
        magnitudes[i] = std::abs(data[i]) / static_cast<float>(n) * 2.0f;
}

}
