import { reactive } from "vue";

export function useValidation() {
  const initialErrors = {
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  };
  const error = reactive({ ...initialErrors });

  const clearErrors = (fields?: (keyof typeof initialErrors)[]) => {
    if (!fields) {
      Object.assign(error, initialErrors);
      return;
    }
    for (const field of fields) error[field] = "";
  };

  const validateName = (name: string) => {
    const fullNameRegex = /^[A-Za-z]{2,}(?: [A-Za-z]{2,})+$/;
    if (!name.trim()) error.name = "Name is required";
    else if (!fullNameRegex.test(name.trim()))
      error.name =
        "Please enter your full name (first and last name, letters only)";
    else error.name = "";
  };

  const validateEmail = (email: string) => {
    const emailReg =
      /^((\+?[0-9\s\-().]{7,})|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}))$/;
    if (!email.trim()) error.email = "Email is required";
    else if (!emailReg.test(email.trim()))
      error.email = "Please enter a valid email address";
    else error.email = "";
  };

  const validatePassword = (password: string) => {
    const passwordReg =
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,20}$/;
    if (!password.trim()) error.password = "Password is required";
    else if (!passwordReg.test(password.trim()))
      error.password =
        "Password min 8 and max 20 character at least one uppercase,lowercase,digit,and special character";
    else error.password = "";
  };

  const validateConfirmPassword = (password: string, confirmPassword: string) => {
    if (!confirmPassword.trim())
      error.confirmPassword = "Please confirm your password";
    else if (password !== confirmPassword)
      error.confirmPassword = "The passwords do not match";
    else error.confirmPassword = "";
  };

  return {
    error,
    clearErrors,
    validateName,
    validateEmail,
    validatePassword,
    validateConfirmPassword,
  };
}
