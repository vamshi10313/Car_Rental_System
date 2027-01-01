import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Shield,
  User,
  Mail,
  KeyRound,
  Database,
  Server,
  Lock,
  CheckCircle2,
  Cpu,
  Layers,
} from 'lucide-react';

export const AdminProfile = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-semibold tracking-wider uppercase mb-1">
          <Shield className="w-4 h-4" />
          Security & Identity
        </div>
        <h1 className="text-3xl font-extrabold text-white">Administrator Profile & System Settings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Master administrative credentials, RBAC governance scope, and cloud architecture configuration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="md:col-span-1 p-6 rounded-3xl glass-panel border border-slate-800 space-y-5 text-center flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-500 text-white flex items-center justify-center font-extrabold text-2xl shadow-xl shadow-amber-500/20 border-2 border-amber-400/30">
            {user?.name?.charAt(0) || 'A'}
          </div>

          <div>
            <h3 className="text-lg font-bold text-white">{user?.name}</h3>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>

          <div className="w-full pt-3 border-t border-slate-800 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Shield className="w-3.5 h-3.5" />
              ROLE_ADMIN
            </span>
            <p className="text-[11px] text-slate-400">Full System Access & Governance Rights</p>
          </div>
        </div>

        {/* Governance & Security Details */}
        <div className="md:col-span-2 space-y-6">
          <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              Administrative Security Authority
            </h4>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="w-4 h-4 text-sky-400" />
                  <div>
                    <p className="font-semibold text-white">Authentication Protocol</p>
                    <p className="text-[11px] text-slate-400">Stateless JSON Web Token (JWT) with BCrypt Hashing</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">
                  ACTIVE
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-purple-400" />
                  <div>
                    <p className="font-semibold text-white">Multi-Tenant Isolation Scope</p>
                    <p className="text-[11px] text-slate-400">Global Oversight (Multi-City & All Garages)</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono text-[10px] font-bold">
                  ENFORCED
                </span>
              </div>
            </div>
          </div>

          {/* System Environment Information */}
          <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-4">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-400" />
              Platform Infrastructure
            </h4>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Cpu className="w-3.5 h-3.5 text-amber-400" />
                  <span>Backend Server</span>
                </div>
                <p className="font-bold text-white">Spring Boot 3 (Java 21)</p>
                <p className="text-[10px] text-emerald-400">Microservices via API Gateway</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Database className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Database Architecture</span>
                </div>
                <p className="font-bold text-white">MySQL 8.4 (Per-Service)</p>
                <p className="text-[10px] text-emerald-400">Isolated Schemas via JPA</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
