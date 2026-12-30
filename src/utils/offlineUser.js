// Which account is signed in. Saved data and waiting changes belong to one account, so that on a shared
// phone or computer nothing is shown to, or sent from, somebody else.
export const currentUserId = (token = localStorage.getItem('authToken')) => {
    try {
        const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(part));
        return String(payload.user?.id ?? payload.id ?? payload.userId ?? '') || null;
    } catch {
        return null;
    }
};
