import { toast } from 'sonner';

export const useToast = () => {
  const success = (title: string, message?: string) => {
    toast.success(title, {
      description: message,
      duration: 3000,
    });
  };

  const error = (title: string, message?: string) => {
    toast.error(title, {
      description: message,
      duration: 5000,
    });
  };

  const warning = (title: string, message?: string) => {
    toast.warning(title, {
      description: message,
      duration: 4000,
    });
  };

  const info = (title: string, message?: string) => {
    toast.info(title, {
      description: message,
      duration: 3000,
    });
  };

  const promise = <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string;
      error: string;
    }
  ) => {
    return toast.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: messages.error,
    });
  };

  return {
    success,
    error,
    warning,
    info,
    promise,
    toast,
  };
};
