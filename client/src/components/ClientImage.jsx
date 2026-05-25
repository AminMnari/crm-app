import { useEffect, useState } from 'react';
import API from '../services/api';

export default function ClientImage({ clientId, alt, ...props }) {
  const [imgUrl, setImgUrl] = useState(null);
  useEffect(() => {
    API.get(`/clients/${clientId}/photo`).then(res => setImgUrl(res.data.dataUrl)).catch(() => setImgUrl(null));
  }, [clientId]);
  if (!imgUrl) {
    return (
      <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#bbb', fontWeight: 'bold' }}>
        <i className="bi bi-person" style={{ fontSize: 24 }}></i>
      </div>
    );
  }
  return <img src={imgUrl} alt={alt} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: '50%', border: '2px solid #eee' }} {...props} />;
} 