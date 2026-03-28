import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Sparkles, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Mock login — simulate delay
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    toast.success("Signed in successfully");
    navigate("/select-context");
  };

  const handleSSO = () => {
    toast.info("SSO redirect — mock only in prototype");
    setTimeout(() => navigate("/select-context"), 600);
  };

  return (
    <div className="min-h-screen bg-surface-base flex items-center justify-center p-mobile">
      <Card className="w-full max-w-sm bg-surface-raised border-surface-border p-8 space-y-8">
        {/* Brand */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-accent-brand/15 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-accent-brand" />
          </div>
          <h1 className="text-heading">PEC Intelligence</h1>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-small text-text-token-secondary">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@company.co.za"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-surface-base border-surface-border text-text-token-primary placeholder:text-text-token-disabled"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-small text-text-token-secondary">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-surface-base border-surface-border text-text-token-primary placeholder:text-text-token-disabled pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-token-disabled hover:text-text-token-secondary transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>

          <Button type="button" variant="secondary" className="w-full" onClick={handleSSO}>
            Sign in with SSO
          </Button>
        </form>

        <div className="text-center">
          <button
            type="button"
            className="text-small text-accent-brand hover:underline underline-offset-4 transition-colors"
            onClick={() => toast.info("Password reset — mock only in prototype")}
          >
            Forgot password?
          </button>
        </div>
      </Card>
    </div>
  );
};

export default Login;
