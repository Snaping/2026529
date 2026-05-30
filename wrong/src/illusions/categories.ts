import { CategoryConfig } from "./types";

export const categories: CategoryConfig[] = [
  {
    id: "motion",
    name: "运动错觉",
    nameEn: "Motion Illusion",
    color: "#f59e0b",
    description: "静态图案让你感受到运动，边缘视觉中的旋转与漂移",
  },
  {
    id: "geometric",
    name: "几何错觉",
    nameEn: "Geometric Illusion",
    color: "#7c3aed",
    description: "线条、角度和形状欺骗你的空间感知",
  },
  {
    id: "color",
    name: "颜色错觉",
    nameEn: "Color Illusion",
    color: "#ec4899",
    description: "背景与环境影响你对颜色的判断",
  },
  {
    id: "brightness",
    name: "亮度错觉",
    nameEn: "Brightness Illusion",
    color: "#06b6d4",
    description: "相同明度在不同环境下呈现截然不同的亮度",
  },
  {
    id: "depth",
    name: "深度错觉",
    nameEn: "Depth Illusion",
    color: "#22c55e",
    description: "不可能的三维结构挑战你的空间认知",
  },
  {
    id: "cognitive",
    name: "认知错觉",
    nameEn: "Cognitive Illusion",
    color: "#f97316",
    description: "大脑如何在图底反转与多稳态间切换",
  },
];

export function getCategoryById(id: string): CategoryConfig | undefined {
  return categories.find((c) => c.id === id);
}
