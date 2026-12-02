import { useState, type FormEvent } from 'react';
import { forgotPassword, login, register, socialLogin as apiSocialLogin, saveSession } from '../api/auth';
import { redirectToExternalUrl } from '../utils/navigation';

interface LoginPageProps {
  onLoginSuccess: () => void;
  /** 由 App 在每次 header 登入／註冊點擊時換 key 重新掛載，所以只在初始化時讀一次 */
  initialRegister?: boolean;
}

export default function LoginPage({ onLoginSuccess, initialRegister = false }: LoginPageProps) {
  const [isRegister, setIsRegister] = useState(initialRegister);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const res = await login({ email: email.trim(), password });
      saveSession(res, rememberMe);
      onLoginSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : '登入失敗，請稍後再試');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('請完整填寫註冊資料');
      return;
    }
    if (password.length < 8 || password.length > 128) {
      setError('密碼需為 8 至 128 個字元');
      return;
    }
    if (password !== confirmPassword) {
      setError('設定密碼與確認密碼不一致');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const res = await register({ name: name.trim(), email: email.trim(), password });
      saveSession(res, rememberMe);
      onLoginSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : '註冊失敗，請稍後再試');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'facebook' | 'google') => {
    setError('');
    setIsLoading(true);
    try {
      const res = await apiSocialLogin(provider);
      if ('authorizationUrl' in res) {
        redirectToExternalUrl(res.authorizationUrl);
      } else {
        saveSession(res, rememberMe);
        onLoginSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '登入失敗，請稍後再試');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setIsLoading(true);
    try {
      await forgotPassword({ email: email.trim() });
      setNotice('若此信箱已註冊，您將收到密碼重設信件。');
    } catch (err) {
      setError(err instanceof Error ? err.message : '無法送出重設請求，請稍後再試');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="pt-[150px] md:pt-40 pb-24 px-5 md:px-12 lg:px-20 min-h-[100dvh] bg-theme-bg text-theme-text flex items-center justify-center relative overflow-hidden">
      <div className="w-full max-w-md relative z-10 animate-fade-in-up">
        {/* Main Card */}
        <div className="bg-[#F4F0EA] border border-theme-text/[0.06] rounded-3xl p-7 sm:p-9 md:p-10 relative overflow-hidden">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-brand-red" />
              <span className="text-[11px] font-display font-bold uppercase tracking-[0.26em] text-brand-red">
                {isForgotPassword ? 'Reset Password' : isRegister ? 'Register to Impact' : 'Log In to Impact'}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-black tracking-tight text-theme-text">
              {isForgotPassword ? '重設密碼' : isRegister ? '註冊帳號' : '會員登入'}
            </h1>
          </div>

          <form className="flex flex-col gap-4" onSubmit={isForgotPassword ? handleForgotPassword : isRegister ? handleRegister : handleLogin}>
            {error && (
              <div className="flex items-center gap-2.5 bg-brand-red/10 border border-brand-red/20 text-brand-red text-xs font-bold tracking-wide px-4 py-3 rounded-2xl">
                <i className="fas fa-exclamation-circle shrink-0" />
                {error}
              </div>
            )}
            {notice && (
              <div className="flex items-center gap-2.5 bg-brand-teal/10 border border-brand-teal/20 text-brand-teal text-xs font-bold tracking-wide px-4 py-3 rounded-2xl">
                <i className="fas fa-circle-check shrink-0" />
                {notice}
              </div>
            )}

            {isRegister && (
              <div className="flex flex-col gap-1.5 relative group text-left">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">姓名 Name</label>
                <div className="relative">
                  <i className="far fa-user absolute left-4 top-1/2 -translate-y-1/2 text-theme-text/40 group-focus-within:text-brand-red transition-colors"></i>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-theme-bg border border-theme-text/10 rounded-xl pl-11 pr-4 py-3 text-base focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors font-sans text-theme-text placeholder-theme-text/30"
                    placeholder="真實姓名"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5 relative group text-left">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">帳號 Email</label>
              <div className="relative">
                <i className="far fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-theme-text/40 group-focus-within:text-brand-red transition-colors"></i>
                <input
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-theme-bg border border-theme-text/10 rounded-xl pl-11 pr-4 py-3 text-base focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors font-sans text-theme-text placeholder-theme-text/30"
                  placeholder="helloworld@example.com"
                />
              </div>
            </div>

            {!isForgotPassword && (
              <div className="flex flex-col gap-1.5 relative group text-left">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65">密碼 Password</label>
                  {!isRegister && (
                    <button
                      type="button"
                      onClick={() => { setIsForgotPassword(true); setError(''); setNotice(''); }}
                      className="text-xs text-theme-text/55 hover:text-brand-red transition-colors underline-offset-4 hover:underline cursor-pointer"
                    >
                      忘記密碼？
                    </button>
                  )}
                </div>
                <div className="relative">
                  <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-theme-text/40 group-focus-within:text-brand-red transition-colors"></i>
                  <input
                    type="password"
                    required
                    minLength={isRegister ? 8 : undefined}
                    maxLength={128}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-theme-bg border border-theme-text/10 rounded-xl pl-11 pr-4 py-3 text-base focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors font-sans text-theme-text placeholder-theme-text/30"
                    placeholder="••••••••"
                  />
                </div>
                {!isRegister && (
                  <label className="flex items-center gap-2 mt-1.5 ml-1 text-xs text-theme-text/70 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-theme-text/30 text-brand-red focus:ring-brand-red/50 cursor-pointer accent-brand-red"
                    />
                    記住我
                  </label>
                )}
              </div>
            )}

            {isRegister && (
              <div className="flex flex-col gap-1.5 relative group text-left">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-theme-text/65 ml-1">確認密碼 Confirm Password</label>
                <div className="relative">
                  <i className="fas fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-theme-text/40 group-focus-within:text-brand-red transition-colors"></i>
                  <input
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-theme-bg border border-theme-text/10 rounded-xl pl-11 pr-4 py-3 text-base focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red/30 transition-colors font-sans text-theme-text placeholder-theme-text/30"
                    placeholder="再次輸入密碼"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="mt-4 w-full bg-brand-red text-white font-bold tracking-widest py-3.5 rounded-full hover:bg-[#7d151c] transition-colors group cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <><i className="fas fa-circle-notch fa-spin mr-2" />{isForgotPassword ? '送出中...' : isRegister ? '註冊中...' : '登入中...'}</>
              ) : (
                <>{isForgotPassword ? '寄送重設信' : isRegister ? '註冊帳號' : '登入'} <i className="fas fa-arrow-right ml-2 text-xs" /></>
              )}
            </button>
          </form>

          {!isRegister && !isForgotPassword && (
            <>
              <div className="mt-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-theme-text/10"></div>
                <span className="text-[11px] font-display tracking-widest text-theme-text/45">或使用以下方式登入</span>
                <div className="h-px flex-1 bg-theme-text/10"></div>
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSocialLogin('facebook')}
                  disabled={isLoading}
                  className="w-full bg-theme-bg border border-theme-text/10 hover:bg-[#ECE6DC] text-theme-text py-3.5 rounded-full flex items-center justify-center gap-3 transition-colors font-bold text-sm tracking-wider cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <i className="fab fa-facebook-f text-[#1877F2] text-base"></i>
                  Facebook 登入
                </button>
                <button
                  type="button"
                  onClick={() => handleSocialLogin('google')}
                  disabled={isLoading}
                  className="w-full bg-theme-bg border border-theme-text/10 hover:bg-[#ECE6DC] text-theme-text py-3.5 rounded-full flex items-center justify-center gap-3 transition-colors font-bold text-sm tracking-wider cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <i className="fab fa-google text-base text-[#DB4437]"></i>
                  Google 登入
                </button>
              </div>
            </>
          )}

          <div className="mt-8 text-center text-xs tracking-wider text-theme-text/60">
            {isForgotPassword ? (
              <button
                type="button"
                onClick={() => { setIsForgotPassword(false); setError(''); setNotice(''); }}
                className="font-bold text-brand-red hover:text-[#7d151c] transition-colors underline underline-offset-4 cursor-pointer"
              >
                返回會員登入
              </button>
            ) : isRegister ? (
              <>
                已經有帳號了嗎？{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(false)}
                  className="font-bold text-brand-red hover:text-[#7d151c] transition-colors underline underline-offset-4 cursor-pointer"
                >
                  立即登入
                </button>
              </>
            ) : (
              <>
                還沒有帳號嗎？{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(true)}
                  className="font-bold text-brand-red hover:text-[#7d151c] transition-colors underline underline-offset-4 cursor-pointer"
                >
                  立即註冊
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
