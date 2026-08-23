export interface WorkflowNode {
  name: string;
  text: string;
  icon: string;
}

export const WORKFLOW_NODES: WorkflowNode[] = [
  { name: "CLIENT", text: "We listen and understand your goals.", icon: "user" },
  { name: "AI STRATEGY", text: "We design the right intelligent solution.", icon: "brain" },
  { name: "AUTOMATION", text: "We build, automate and integrate everything.", icon: "gear" },
  { name: "RESULTS", text: "You grow. We optimize. You scale.", icon: "chart" },
];
