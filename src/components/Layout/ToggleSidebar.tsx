import React from "react";
import { Button, Tooltip } from "antd";
import { MenuOutlined, CloseOutlined } from "@ant-design/icons";
import { useSelector, useDispatch } from "react-redux";
import { toggleSidebar } from "@/store/slices/uiSlice";
import type { RootState,AppDispatch } from "@/store/index";

const ToggleSidebar: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const isSidebarOpen = useSelector((state: RootState) => state.ui.isSidebarOpen);

  const tooltipTitle = isSidebarOpen ? "收起侧边栏" : "展开侧边栏";

  return (
    <Tooltip title={tooltipTitle}>
      <Button
        type="text"
        icon={isSidebarOpen ? <CloseOutlined /> : <MenuOutlined />}
        onClick={() => dispatch(toggleSidebar())}
      />
    </Tooltip>
  );
};

export default ToggleSidebar;