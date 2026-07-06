import { useState } from "react";
import { useAccountStore } from "../store/accountStore";

export const useSaveAccount = () => {
    const [loading, setLoading] = useState(false);
    const { createAccount, updateAccount } = useAccountStore();

    const save = async (accountData, isEdit = false) => {
        setLoading(true);
        try {
            if (isEdit) {
                await updateAccount(accountData.id, accountData);
            } else {
                await createAccount(accountData);
            }
            setLoading(false);
            return { success: true };
        } catch (error) {
            setLoading(false);
            return { success: false, error };
        }
    };

    return { save, loading };
};
