import React from 'react';

const Toast = ({ message, type = 'info', onClose }) => {
	if (!message) return null;
	return (
		<div className={`toast toast-${type}`} role="alert" style={{position: 'fixed', top: 24, right: 24, zIndex: 9999, minWidth: 220}}>
			<span>{message}</span>
			{onClose && (
				<button onClick={onClose} style={{marginLeft: 12, background: 'none', border: 'none', cursor: 'pointer'}}>✕</button>
			)}
		</div>
	);
};
export default Toast;