import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ArrowUpRight, ArrowDownLeft, History, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard({ user, onLogout }) {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [accountRes, transactionsRes] = await Promise.all([
        axios.get(`${API}/account`),
        axios.get(`${API}/transactions`),
      ]);
      setAccount(accountRes.data);
      setTransactions(transactionsRes.data.slice(0, 5));
    } catch (error) {
      toast.error("Failed to load account data");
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
    <div className="flex h-screen bg-white" data-testid="dashboard-page">
      <Sidebar user={user} onLogout={onLogout} />
      
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-4xl font-black mb-2" style={{ fontFamily: 'Chivo, sans-serif' }} data-testid="dashboard-title">
              Welcome back, {user?.name.split(' ')[0]}
            </h1>
            <p className="text-gray-600 text-lg">{account?.company_name}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
            <div className="md:col-span-8">
              <Card className="bg-white border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-300 rounded-xl p-8 relative overflow-hidden balance-glow" data-testid="balance-card">
                <div className="relative z-10">
                  <p className="text-sm font-medium tracking-wide uppercase text-gray-500 mb-2">Current Balance</p>
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-6xl font-black" style={{ fontFamily: 'Chivo, sans-serif' }} data-testid="account-balance">
                      {account?.currency}{account?.balance.toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="flex gap-3">
                    <Button
                      onClick={() => navigate('/transfer')}
                      className="bg-[#E3000F] text-white hover:bg-[#C5000D] rounded-full px-6 py-3 font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                      data-testid="transfer-button"
                    >
                      <Send size={18} className="mr-2" />
                      Transfer
                    </Button>
                    <Button
                      onClick={() => navigate('/transactions')}
                      className="border-2 border-gray-200 text-gray-900 hover:border-black hover:bg-gray-50 rounded-full px-6 py-3 font-medium transition-all duration-300"
                      data-testid="view-history-button"
                    >
                      <History size={18} className="mr-2" />
                      View History
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            <div className="md:col-span-4">
              <Card className="bg-white border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all duration-300 rounded-xl p-6" data-testid="signatories-card">
                <h3 className="text-xl font-bold mb-4" style={{ fontFamily: 'Chivo, sans-serif' }}>Account Signatories</h3>
                <div className="space-y-4">
                  {account?.signatories.map((signatory, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors" data-testid={`signatory-${index}`}>
                      <Avatar className="h-12 w-12 border-2 border-gray-100">
                        <AvatarImage src={signatory.avatar} alt={signatory.name} />
                        <AvatarFallback>{signatory.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-sm">{signatory.name}</p>
                        <p className="text-xs text-gray-500">{signatory.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          <Card className="bg-white border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] rounded-xl p-6" data-testid="recent-transactions-card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold" style={{ fontFamily: 'Chivo, sans-serif' }}>Recent Transactions</h3>
              <Button
                variant="ghost"
                onClick={() => navigate('/transactions')}
                className="text-[#E3000F] hover:text-[#C5000D] font-medium"
                data-testid="view-all-button"
              >
                View All
              </Button>
            </div>
            
            {transactions.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No transactions yet</p>
            ) : (
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all duration-200"
                    data-testid={`transaction-${transaction.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        transaction.type === 'credit' ? 'bg-green-100' : 'bg-red-50'
                      }`}>
                        {transaction.type === 'credit' ? (
                          <ArrowDownLeft size={20} className="text-green-600" />
                        ) : (
                          <ArrowUpRight size={20} className="text-[#E3000F]" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold">{transaction.description}</p>
                        {transaction.recipient && (
                          <p className="text-sm text-gray-500">To: {transaction.recipient}</p>
                        )}
                        <p className="text-xs text-gray-400">{new Date(transaction.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold text-lg ${
                        transaction.type === 'credit' ? 'text-green-600' : 'text-[#E3000F]'
                      }`}>
                        {transaction.type === 'credit' ? '+' : '-'}{account?.currency}{transaction.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">{transaction.status}</p>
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