'use client';

import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot, GitBranch, Wrench, MessageSquare } from 'lucide-react';
import { useAgentStore } from '@/store/useAgentStore';
import { useWorkflowStore } from '@/store/useWorkflowStore';
import { useToolStore } from '@/store/useToolStore';

export default function DashboardPage() {
  const { agents, fetchAgents } = useAgentStore();
  const { workflows, fetchWorkflows } = useWorkflowStore();
  const { tools, fetchTools } = useToolStore();

  useEffect(() => {
    fetchAgents();
    fetchWorkflows();
    fetchTools();
  }, []);

  const stats = [
    {
      title: '智能体',
      value: agents.length,
      icon: Bot,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      title: '工作流',
      value: workflows.length,
      icon: GitBranch,
      color: 'text-green-500',
      bg: 'bg-green-500/10',
    },
    {
      title: '工具',
      value: tools.length,
      icon: Wrench,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
    },
    {
      title: '对话',
      value: 0,
      icon: MessageSquare,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">仪表盘</h1>
        <p className="text-muted-foreground mt-1">
          欢迎使用 LocalAgent - 本地AI工作流自动化平台
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`${stat.bg} p-2 rounded-lg`}>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>快速开始</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
              <Bot className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <p className="font-medium">创建智能体</p>
                <p className="text-sm text-muted-foreground">
                  配置AI助手的角色、提示词和工具
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
              <GitBranch className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <p className="font-medium">编排工作流</p>
                <p className="text-sm text-muted-foreground">
                  拖拽节点设计自动化流程
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted">
              <Wrench className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <p className="font-medium">集成工具</p>
                <p className="text-sm text-muted-foreground">
                  连接文件系统、终端等本地工具
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>最近智能体</CardTitle>
          </CardHeader>
          <CardContent>
            {agents.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                暂无智能体，点击"智能体"开始创建
              </p>
            ) : (
              <div className="space-y-3">
                {agents.slice(0, 5).map((agent) => (
                  <div
                    key={agent.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{agent.name}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {agent.description || '暂无描述'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}