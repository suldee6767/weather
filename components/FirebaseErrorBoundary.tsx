'use client';

import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Firestore operation failed.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-light-background dark:bg-dark-background text-light-on-surface dark:text-dark-on-surface">
          <div className="max-w-lg w-full rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-3">
            <h2 className="font-headline text-xl font-semibold">Firebase алдаа</h2>
            <p className="font-mono text-xs break-all text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="self-start px-4 py-2 rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-medium cursor-pointer"
            >
              Дахин оролдох
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
