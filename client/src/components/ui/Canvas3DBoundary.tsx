import { Component, type ReactNode } from "react";

interface Canvas3DBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface Canvas3DBoundaryState {
  hasError: boolean;
}

export default class Canvas3DBoundary extends Component<
  Canvas3DBoundaryProps,
  Canvas3DBoundaryState
> {
  state: Canvas3DBoundaryState = { hasError: false };

  static getDerivedStateFromError(): Canvas3DBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}
