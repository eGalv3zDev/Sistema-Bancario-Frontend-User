import { axiosAdmin as axiosClient } from "./api";

// ================= ACCOUNTS =================
export const getAccounts = async (page = 1, limit = 10, search = '') => {
    const { data } = await axiosClient.get("/accounts", {
        params: { page, limit, search }
    });
    return data;
};

export const getAccountById = async (id) => {
    const { data } = await axiosClient.get(`/accounts/${id}`);
    return data;
};

export const downloadStatement = async (accountId, from, to) => {
    const response = await axiosClient.get(`/accounts/${accountId}/statement`, {
        params: { from, to },
        responseType: 'blob'
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    const contentDisposition = response.headers['content-disposition'];
    let fileName = `Estado_Cuenta_${accountId}.pdf`;
    if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match && match.length === 2) fileName = match[1];
    }
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

// ================= CARDS =================
export const getCards = async (page = 1, limit = 10, isActive = true) => {
    const { data } = await axiosClient.get("/cards", {
        params: { page, limit, isActive }
    });
    return data;
};

export const getCardById = async (id) => {
    const { data } = await axiosClient.get(`/cards/${id}`);
    return data;
};

// ================= TRANSFERS =================
export const getTransfers = async (page = 1, limit = 10, account = null) => {
    const { data } = await axiosClient.get("/transfers", {
        params: { page, limit, ...(account && { account }) }
    });
    return data;
};

export const createTransfer = async (transferData) => {
    const { data } = await axiosClient.post("/transfers", transferData);
    return data;
};

// ================= LOANS =================
export const getLoans = async (page = 1, limit = 10, isActive = true) => {
    const { data } = await axiosClient.get("/loans", {
        params: { page, limit, isActive }
    });
    return data;
};

export const getLoanById = async (id) => {
    const { data } = await axiosClient.get(`/loans/${id}`);
    return data;
};

export const createLoan = async (loanData) => {
    const { data } = await axiosClient.post("/loans", loanData);
    return data;
};

export const payLoan = async (loanId, paymentData) => {
    const { data } = await axiosClient.post(`/loans/${loanId}/pay`, paymentData);
    return data;
};

// ================= SERVICES =================
export const getServicePayments = async (page = 1, limit = 10) => {
    const { data } = await axiosClient.get("/services", {
        params: { page, limit }
    });
    return data;
};

export const payService = async (serviceData) => {
    const { data } = await axiosClient.post("/services", serviceData);
    return data;
};

// ================= MICRO LOANS (ZIGI) =================
export const requestMicroLoan = async (loanData) => {
    const { data } = await axiosClient.post("/loans/micro", loanData);
    return data;
};

export const payMicroLoan = async (loanId, paymentData) => {
    const { data } = await axiosClient.post(`/loans/micro/${loanId}/pay`, paymentData);
    return data;
};
