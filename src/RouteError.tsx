import { Component, type ReactNode } from 'react'

export default class RouteError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children

    return (
      <div className="container content-page" role="alert">
        <div className="page-heading recovery-panel">
          <h1>This page couldn’t load</h1>
          <p>Reload to try again, or choose another section from the navigation.</p>
          <button type="button" className="button primary" onClick={() => window.location.reload()}>Reload page</button>
          <a className="text-link" href="/">Return home</a>
        </div>
      </div>
    )
  }
}
