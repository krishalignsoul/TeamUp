export const login = {
  pageTitle: "Sign In — TeamUp CRM",
  eyebrow: "Member Access",
  title: "Sign In",
  username: "Username",
  password: "Password",
  usernamePlaceholder: "Enter your username",
  passwordPlaceholder: "Enter your password",
  showPassword: "Show password",
  hidePassword: "Hide password",
  forgotPassword: "Forgot password?",
  signupPrompt: "Don't have an account?",
  signup: "Sign Up",
  badge: "Imperial Suite",
  welcome: "Welcome",
  welcomeAccent: "Back!",
  description: "We’re delighted to have you with us again. Sign in to pick up right where you left off.",
  demoMessage: "Demo only. Sign-in is not connected yet.",
  invalidCredentials: "Invalid username or password. (Demo: admin / TeamUp@123)",
  demoCredentials: {
    username: "admin",
    password: "TeamUp@123",
  },
} as const;

export const authOptions = {
  divider: "Or with",
  google: "Google",
  apple: "Apple",
  demoMessage: "",
} as const;
