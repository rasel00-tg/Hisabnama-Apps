import React from 'react';
import { RotateCcw, AlertTriangle } from 'lucide-react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Unhandled Error Boundary caught an error:', error, errorInfo);
        this.setState({ errorInfo });
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null, errorInfo: null });
        if (typeof window !== 'undefined') {
            window.location.reload();
        }
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center p-6 bg-emerald-50 dark:bg-gray-900 text-gray-900 dark:text-white">
                    <div className="max-w-md w-full p-8 rounded-[2.5rem] bg-white dark:bg-gray-800 shadow-2xl border border-emerald-100 dark:border-gray-700 text-center space-y-6">
                        <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-inner">
                            <AlertTriangle size={32} />
                        </div>

                        <div className="space-y-2">
                            <h2 className="text-2xl font-black text-emerald-800 dark:text-emerald-400">
                                সাময়িক সমস্যা দেখা দিয়েছে
                            </h2>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300 leading-relaxed">
                                অ্যাপটি পুনরায় চালু করতে বা রিলোড দিতে নিচের বাটনে ট্যাপ করুন।
                            </p>
                        </div>

                        <button
                            onClick={this.handleReset}
                            className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2 transition-all"
                        >
                            <RotateCcw size={18} />
                            <span>পুনরায় চেষ্টা করুন</span>
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
