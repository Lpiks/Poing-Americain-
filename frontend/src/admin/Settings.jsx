
import React from 'react';

const Settings = () => {
    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Settings</h1>

                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">Account Security</h2>
                    <form className="space-y-4 max-w-md">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Current Password</label>
                            <input type="password" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">New Password</label>
                            <input type="password" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                        </div>
                        <button type="button" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                            Update Password
                        </button>
                    </form>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">Store Configuration</h2>
                    <p className="text-gray-500">Global store settings (currency, language defaults) will go here.</p>
                </div>
            </div>
        </div>
    );
};

export default Settings;
