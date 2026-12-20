import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'#0a0a0f', color:'#a78bfa', fontFamily:'monospace', fontSize:'1.2rem' }}>
      Loading...
    </div>
  );

  return user ? children : <Navigate to="/login" replace />;
}