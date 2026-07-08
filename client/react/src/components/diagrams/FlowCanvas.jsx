import { ReactFlow, Background, Controls, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import BrowserNode from './nodes/BrowserNode';
import ServerNode from './nodes/ServerNode';
import DatabaseNode from './nodes/DatabaseNode';
import AuthProviderNode from './nodes/AuthProviderNode';
import AnimatedEdge from './edges/AnimatedEdge';

const nodeTypes = {
  browser: BrowserNode,
  server: ServerNode,
  database: DatabaseNode,
  authProvider: AuthProviderNode,
};

const edgeTypes = {
  animated: AnimatedEdge,
};

const defaultEdgeOptions = {
  type: 'animated',
  animated: false,
};

export default function FlowCanvas({ nodes, edges, className = '' }) {
  return (
    <div className={`w-full h-full min-h-[300px] rounded-xl overflow-hidden border border-border bg-surface-0 ${className}`}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag={false}
        zoomOnScroll={false}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="rgba(148, 163, 184, 0.05)" gap={24} size={1} />
      </ReactFlow>
    </div>
  );
}
