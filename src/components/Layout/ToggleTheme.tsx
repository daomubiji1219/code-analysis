// src/components/ThemeToggle/ThemeToggle.tsx
import React from "react";
import { Button, Tooltip } from "antd";
// 可选：使用 Ant Design Icons
import { SunOutlined, MoonOutlined } from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { toggleTheme } from "@/store/slices/uiSlice";
import type { RootState } from "@/store/index";

const ThemeToggle: React.FC = () => {
  const dispatch = useDispatch();
  const currentTheme = useSelector((state: RootState) => state.ui.theme);
  const tooltipTitle =
    currentTheme === "Light" ? "切换至暗黑模式" : "切换至明亮模式";
  return (
    <Tooltip title={tooltipTitle}>
      <Button
        type="text"
        icon={currentTheme === "Light" ? <MoonOutlined /> : <SunOutlined />}
        onClick={() => dispatch(toggleTheme())}
      />
    </Tooltip>
  );
};

export default ThemeToggle;
