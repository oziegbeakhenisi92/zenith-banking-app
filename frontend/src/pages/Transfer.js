import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "@/components/Sidebar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { Send, ArrowLeft } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Transfer({ user, onLogout }) {
  const [account, setAccount] = useState(null);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAccount();
  }, []);

  const fetchAccount = async () => {
    try {
      const response = await axios.get(`${API}/account`);
      setAccount(response.data);
    } catch (error) {
      toast.error("Failed to load account data");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const transferAmount = parseFloat(amount);
    if (transferAmount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }
    
    if (transferAmount > account?.balance) {
      toast.error("Insufficient funds");
      return;
    }

    setLoading(true);

    try {
      await axios.post(`${API}/transfer`, {
        recipient,
        amount: transferAmount,
        description,
      });
      toast.success("Transfer successful!");
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-white" data-testid="transfer-page">
      <Sidebar user={user} onLogout={onLogout} />
      
      <div className="flex-1 overflow-auto">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="mb-6 text-gray-600 hover:text-gray-900"
            data-testid="back-button"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Dashboard
          </Button>

          <div className="mb-8">
            <h1 className="text-4xl font-black mb-2" style={{ fontFamily: 'Chivo, sans-serif' }} data-testid="transfer-title">
              Transfer Money
            </h1>
            <p className="text-gray-600 text-lg">Send money to another account</p>
          </div>

          <div className="grid gap-6">
            <Card className="bg-[#FEF2F2] border border-red-100 rounded-xl p-6" data-testid="available-balance-card">
              <p className="text-sm font-medium tracking-wide uppercase text-gray-600 mb-1">Available Balance</p>
              <p className="text-3xl font-black" style={{ fontFamily: 'Chivo, sans-serif' }} data-testid="available-balance">
                {account?.currency}{account?.balance.toFixed(2)}
              </p>
            </Card>

            <Card className="bg-white border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] rounded-xl p-8" data-testid="transfer-form-card">
              <form onSubmit={handleSubmit} className="space-y-6" data-testid="transfer-form">
                <div className="space-y-2">
                  <Label htmlFor="recipient" className="text-sm font-medium">Recipient Name / Account</Label>
                  <Input
                    id="recipient"
                    type="text"
                    placeholder="Enter recipient name or account number"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    required
                    className="h-12 rounded-md border-gray-200 focus:border-[#E3000F] focus:ring-[#E3000F] bg-gray-50/50"
                    data-testid="recipient-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount" className="text-sm font-medium">Amount ({account?.currency})</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    className="h-12 rounded-md border-gray-200 focus:border-[#E3000F] focus:ring-[#E3000F] bg-gray-50/50"
                    data-testid="amount-input"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-sm font-medium">Description</Label>
                  <Input
                    id="description"
                    type="text"
                    placeholder="What's this transfer for?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    className="h-12 rounded-md border-gray-200 focus:border-[#E3000F] focus:ring-[#E3000F] bg-gray-50/50"
                    data-testid="description-input"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#E3000F] text-white hover:bg-[#C5000D] rounded-full px-8 py-6 font-bold text-base shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
                  data-testid="submit-transfer-button"
                >
                  <Send size={20} className="mr-2" />
                  {loading ? "Processing..." : "Send Transfer"}
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}