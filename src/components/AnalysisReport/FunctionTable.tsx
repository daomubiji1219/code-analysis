import React from "react";
import { Card, Tag, Typography } from "antd";
import { FunctionOutlined } from "@ant-design/icons";
import { DataTable, ThemeProvider } from "@daomu/flexi-ui";
import type { Column } from "@daomu/flexi-ui";
import type { FunctionInfo } from "@/types/analysis";
import { getComplexityLevel } from "./utils";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/index";

const { Text } = Typography;

interface FunctionTableProps {
  functions: FunctionInfo[];
}

const FunctionTable: React.FC<FunctionTableProps> = ({ functions }) => {
  const theme = useSelector((state: RootState) => state.ui.theme);
  // 为数据添加唯一 id
  const dataWithId = functions.map((func, index) => ({ ...func, id: index }));

  const columns: Column<FunctionInfo & { id: number }>[] = [
    {
      key: "name",
      title: "函数名",
      render: (value: unknown) => <Text code>{String(value)}</Text>,
    },
    {
      key: "startLine",
      title: "行数范围",
      render: (_, record: FunctionInfo & { id: number }) =>
        `${record.startLine}-${record.endLine}`,
    },
    {
      key: "parameters",
      title: "参数数量",
    },
    {
      key: "cyclomaticComplexity",
      title: "圈复杂度",
      render: (value: unknown) => {
        const complexity = Number(value);
        const level = getComplexityLevel(complexity);
        return (
          <Tag color={level.color}>
            {complexity} ({level.level})
          </Tag>
        );
      },
    },
    {
      key: "cognitiveComplexity",
      title: "认知复杂度",
      render: (value: unknown) => {
        const complexity = Number(value);
        const level = getComplexityLevel(complexity);
        return (
          <Tag color={level.color}>
            {complexity} ({level.level})
          </Tag>
        );
      },
    },
  ];

  return (
    <Card
      title={
        <>
          <FunctionOutlined /> 函数分析 ({functions.length})
        </>
      }
      style={{ marginBottom: "24px" }}
    >
      <ThemeProvider mode={theme === "Dark" ? "dark" : "light"}>
        <DataTable
          data={dataWithId}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </ThemeProvider>
    </Card>
  );
};

export default FunctionTable;
