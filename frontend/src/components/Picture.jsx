import { useEffect, useState } from 'react';
import axios from 'axios';
import api, { errorMessage } from '../api';

export default function Picture({ employee }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!employee.picture) return undefined;
    const controller = new AbortController();
    let objectUrl;
    setUrl('');
    setError('');
    api.get(`/emp/employees/${employee._id}/picture`, { responseType: 'blob', signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) {
          objectUrl = URL.createObjectURL(response.data);
          setUrl(objectUrl);
        }
      })
      .catch((requestError) => {
        if (!axios.isCancel(requestError)) setError(errorMessage(requestError));
      });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [employee._id, employee.picture]);

  if (!employee.picture) return <div className="grid size-40 shrink-0 place-items-center rounded-lg bg-dark-khaki-100 text-pitch-black-700">No picture</div>;
  if (error) return <p className="error" role="alert">Could not load picture: {error}</p>;
  if (!url) return <div className="grid size-40 shrink-0 place-items-center rounded-lg bg-dark-khaki-100 text-pitch-black-700" role="status">Loading picture...</div>;
  return <img className="size-40 shrink-0 rounded-lg object-cover" src={url} alt={`${employee.first_name} ${employee.last_name}`} />;
}
