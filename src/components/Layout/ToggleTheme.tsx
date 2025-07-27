// src/components/Layout/ToggleTheme.tsx
import React from "react";
import { Button, Tooltip } from "antd";
import { SunOutlined, MoonOutlined } from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { toggleTheme } from "@/store/slices/uiSlice";
import type { RootState } from "@/store/index";

const ThemeToggle: React.FC = () => {
  const dispatch = useDispatch();
  const currentTheme = useSelector((state: RootState) => state.ui.theme);
  const isDark = currentTheme === "Dark";
  
  const tooltipTitle = isDark ? "切换至明亮模式" : "切换至暗黑模式";
  
  return (
    <Tooltip title={tooltipTitle} placement="bottom">
      <Button
        type="text"
        size="large"
        icon={isDark ? <SunOutlined /> : <MoonOutlined />}
        onClick={() => dispatch(toggleTheme())}
        style={{
          borderRadius: '8px',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          color: isDark ? '#fbbf24' : '#6366f1',
          fontSize: '16px',
        }}
        className="theme-toggle-btn"
      />
    </Tooltip>
  );
};

export default ThemeToggle;
