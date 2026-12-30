import { useCallback, useEffect, useState } from 'react';
import apiClient from '../utils/apiClient';

// Who had this animal, what it was sold for, its litters and the open request (GET /transfers/animal/:id).
// Only the owner and the maker of the profile get an answer; `creatorId` is only in the full record they receive.
const running = new Map(); // the card and the timeline ask at the same time

const load = (id) => {
    if (!running.has(id)) running.set(id, apiClient.get(`/transfers/animal/${id}`).then(({ data }) => data).finally(() => running.delete(id)));
    return running.get(id);
};

export default function useOwnership(animal, authToken) {
    const id = authToken && animal?.creatorId ? animal.id_public : null;
    const [data, setData] = useState(null);
    const refresh = useCallback(() => {
        if (!id) return () => {};
        let active = true;
        load(id).then((result) => { if (active) setData(result && Array.isArray(result.history) ? result : null); })
            .catch(() => { if (active) setData(null); }); // offline, or no longer allowed to see it
        return () => { active = false; };
    }, [id]);
    useEffect(() => {
        setData(null);
        let stop = refresh();
        const again = () => { stop(); stop = refresh(); };
        window.addEventListener('animals-changed', again);
        return () => { stop(); window.removeEventListener('animals-changed', again); };
    }, [refresh]);
    return data;
}
