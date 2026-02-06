import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Card } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Transactions({ user, onLogout }) {
  const [transactions, setTransactions] = useState([]);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [transactionsRes, accountRes] = await Promise.all([
        axios.get(`${API}/transactions`),
        axios.get(`${API}/account`),
      ]);
      setTransactions(transactionsRes.data);
      setAccount(accountRes.data);
    } catch (error) {
      toast.error("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#E3000F] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white" data-testid="transactions-page">
      <Sidebar user={user} onLogout={onLogout} />
      
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-black mb-2" style={{ fontFamily: 'Chivo, sans-serif' }} data-testid="transactions-title">
              Transaction History
            </h1>
            <p className="text-gray-600 text-lg">View all your account transactions</p>
          </div>

          <Card className="bg-white border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] rounded-xl p-6" data-testid="transactions-list">
            {transactions.length === 0 ? (
              <p className="text-center text-gray-500 py-12">No transactions yet</p>
            ) : (
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all duration-200"
                    data-testid={`transaction-${transaction.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        transaction.type === 'credit' ? 'bg-green-100' : 'bg-red-50'
                      }`}>
                        {transaction.type === 'credit' ? (
                          <ArrowDownLeft size={24} className="text-green-600" />
                        ) : (
                          <ArrowUpRight size={24} className="text-[#E3000F]" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-lg">{transaction.description}</p>
                        {transaction.recipient && (
                          <p className="text-sm text-gray-600 mt-1">To: {transaction.recipient}</p>
                        )}
                        <p className="text-sm text-gray-400 mt-1">
                          {new Date(transaction.date).toLocaleString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-black text-2xl ${
                        transaction.type === 'credit' ? 'text-green-600' : 'text-[#E3000F]'
                      }`} style={{ fontFamily: 'Chivo, sans-serif' }}>
                        {transaction.type === 'credit' ? '+' : '-'}{account?.currency}{transaction.amount.toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500 capitalize mt-1">{transaction.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}