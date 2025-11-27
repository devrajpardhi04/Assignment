import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminService } from '../services/api';
import type { Transaction } from '../types';

export const TransactionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadTransaction();
  }, [id]);

  const loadTransaction = async () => {
    try {
      const data = await adminService.getTransactionDetail(parseInt(id!));
      setTransaction(data.transaction);
    } catch (error) {
      console.error('Failed to load transaction:', error);
    }
  };

  if (!transaction) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-500 hover:text-blue-600"
          >
            ← Back to Dashboard
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-6">Transaction Details</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(transaction).map(([key, value]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  {key.replace(/_/g, ' ').toUpperCase()}
                </label>
                <p className="text-gray-900">
                  {key === 'amount' ? formatCurrency(value as number) :
                   key.includes('date') ? new Date(value as string).toLocaleString() :
                   typeof value === 'object' ? JSON.stringify(value) :
                   value?.toString() || 'N/A'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};