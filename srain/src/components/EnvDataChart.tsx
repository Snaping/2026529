import { ENV_DATA } from '@/data/detailData'
import { BarChart3 } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  Legend,
} from 'recharts'

const phColor = '#c8e64a'
const so2Color = '#ff6b35'
const noxColor = '#4a9eff'
const areaColor = '#7bb8ff'

export default function EnvDataChart() {
  return (
    <section className="mb-16">
      <div className="flex items-center gap-3 mb-8">
        <BarChart3 size={24} className="text-acid-yellow" />
        <h2 className="section-title text-gradient-acid">环境影响数据</h2>
      </div>

      <p className="text-acid-cloud/60 text-sm mb-8 max-w-2xl leading-relaxed">
        以下数据展示了中国近25年来酸雨相关指标的变化趋势，反映了污染治理的成效与挑战。
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="glass-card p-6">
          <h3 className="font-display text-xs tracking-wider text-acid-cloud/60 mb-4">
            降水pH值变化趋势
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={ENV_DATA}>
              <defs>
                <linearGradient id="phGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={phColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={phColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#e8edf580' }} />
              <YAxis domain={[3.5, 6]} tick={{ fontSize: 11, fill: '#e8edf580' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1f2e',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="phValue"
                stroke={phColor}
                fill="url(#phGrad)"
                strokeWidth={2}
                name="pH值"
              />
            </AreaChart>
          </ResponsiveContainer>
          <div className="mt-3 flex items-center gap-4 text-xs text-acid-cloud/40">
            <span>pH &lt; 5.6 为酸雨</span>
            <span>pH &lt; 4.5 为重酸雨</span>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-display text-xs tracking-wider text-acid-cloud/60 mb-4">
            SO₂/NOx排放量 (万吨)
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={ENV_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#e8edf580' }} />
              <YAxis tick={{ fontSize: 11, fill: '#e8edf580' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1f2e',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '12px', color: '#e8edf580' }}
              />
              <Line type="monotone" dataKey="so2Emission" stroke={so2Color} strokeWidth={2} dot={{ r: 3 }} name="SO₂排放" />
              <Line type="monotone" dataKey="noxEmission" stroke={noxColor} strokeWidth={2} dot={{ r: 3 }} name="NOx排放" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass-card p-6 mb-8">
        <h3 className="font-display text-xs tracking-wider text-acid-cloud/60 mb-4">
          酸雨影响面积变化 (万km²)
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={ENV_DATA}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={areaColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={areaColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#e8edf580' }} />
            <YAxis tick={{ fontSize: 11, fill: '#e8edf580' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1f2e',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                fontSize: '12px',
              }}
            />
            <Area type="monotone" dataKey="affectedArea" stroke={areaColor} fill="url(#areaGrad)" strokeWidth={2} name="影响面积" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-display text-xs tracking-wider text-acid-yellow mb-4">pH值色阶对照</h3>
        <div className="flex items-center gap-1">
          {Array.from({ length: 14 }, (_, i) => {
            const ph = i + 1
            const hue = ph <= 7 ? 0 : (ph - 7) * 25.7
            const saturation = Math.abs(ph - 7) * 7
            const color = ph <= 7
              ? `hsl(0, ${Math.min(100, saturation + 40)}%, ${50 - Math.min(30, (7 - ph) * 4)}%)`
              : `hsl(240, ${Math.min(80, saturation)}%, ${50 + Math.min(20, (ph - 7) * 3)}%)`
            return (
              <div key={ph} className="flex-1 text-center">
                <div
                  className="h-8 rounded-sm mb-1"
                  style={{ backgroundColor: color }}
                />
                <span className="text-[9px] text-acid-cloud/40">{ph}</span>
              </div>
            )
          })}
        </div>
        <div className="flex justify-between text-xs text-acid-cloud/40 mt-2">
          <span>← 强酸性</span>
          <span>中性</span>
          <span>强碱性 →</span>
        </div>
      </div>
    </section>
  )
}
