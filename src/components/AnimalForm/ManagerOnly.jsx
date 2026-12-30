import React from 'react';

/** Fields of a shared animal that only the manager may change: greyed out for a co-owner (`locked`). */
export default function ManagerOnly({ locked, children }) {
    if (!locked) return children;
    return <fieldset disabled className="contents [&>*]:opacity-60 [&_:disabled]:cursor-not-allowed">{children}</fieldset>;
}
