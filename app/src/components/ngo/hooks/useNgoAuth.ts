import React, { useState } from 'react';
import { NgoMember } from '../../../types';
import { getNgoMembers, saveNgoMembers } from '../../../lib/db';

export interface UseNgoAuthReturn {
  isLoggedIn: boolean; setIsLoggedIn: (v: boolean) => void;
  authEmail: string; setAuthEmail: (v: string) => void;
  authId: string; setAuthId: (v: string) => void;
  currentUser: NgoMember | null; setCurrentUser: (u: NgoMember | null) => void;
  regName: string; setRegName: (v: string) => void;
  regEmail: string; setRegEmail: (v: string) => void;
  regPhone: string; setRegPhone: (v: string) => void;
  regOrg: string; setRegOrg: (v: string) => void;
  regRole: 'investigator' | 'agent' | 'leadership'; setRegRole: (r: any) => void;
  showRegistrationSuccess: string | null; setShowRegistrationSuccess: (v: string | null) => void;
  adminRegName: string; setAdminRegName: (v: string) => void;
  adminRegEmail: string; setAdminRegEmail: (v: string) => void;
  adminRegPhone: string; setAdminRegPhone: (v: string) => void;
  adminRegRole: 'investigator' | 'agent' | 'leadership'; setAdminRegRole: (r: any) => void;
  adminRegOrg: string; setAdminRegOrg: (v: string) => void;
  handleSelfRegistration: (e: any) => void;
  handleAdminRegisterMember: (e: any) => void;
  handleMemberLogin: (e: any) => void;
  handleLogout: () => void;
}

export function useNgoAuth(
  members: NgoMember[],
  setMembers: (m: NgoMember[]) => void,
  setActiveTab: (t: string) => void,
  addToast: (type: 'error' | 'success' | 'info', title: string, msg?: string) => void,
  triggerToast: (msg: string) => void,
  playSound: () => void,
): UseNgoAuthReturn {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authId, setAuthId] = useState('');
  const [currentUser, setCurrentUser] = useState<NgoMember | null>(null);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regOrg, setRegOrg] = useState('Antenne Régionale Abidjan');
  const [regRole, setRegRole] = useState<'investigator' | 'agent' | 'leadership'>('investigator');
  const [showRegistrationSuccess, setShowRegistrationSuccess] = useState<string | null>(null);

  const [adminRegName, setAdminRegName] = useState('');
  const [adminRegEmail, setAdminRegEmail] = useState('');
  const [adminRegPhone, setAdminRegPhone] = useState('');
  const [adminRegRole, setAdminRegRole] = useState<'investigator' | 'agent' | 'leadership'>('investigator');
  const [adminRegOrg, setAdminRegOrg] = useState('Secrétariat Central');

  const handleSelfRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim()) {
      addToast('error', 'Champs obligatoires', 'Veuillez remplir les informations obligatoires (Nom et Email).');
      return;
    }
    const uniqueId = 'NGO-' + (regRole === 'investigator' ? 'INV' : regRole === 'agent' ? 'AGE' : 'DIR') + '-' + Math.floor(100 + Math.random() * 900);
    const newMember: NgoMember = {
      id: uniqueId, name: regName, role: regRole, email: regEmail,
      phone: regPhone || '+225 00 00 00 00', organization: regOrg,
      status: 'active', registeredDate: new Date().toISOString().split('T')[0],
    };
    const next = [...members, newMember];
    saveNgoMembers(next);
    setMembers(next);
    setShowRegistrationSuccess(uniqueId);
    playSound();
    setRegName(''); setRegEmail(''); setRegPhone('');
  };

  const handleAdminRegisterMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminRegName.trim() || !adminRegEmail.trim()) { addToast('error', 'Champs obligatoires', 'Informations incomplètes.'); return; }
    const uniqueId = 'NGO-' + (adminRegRole === 'investigator' ? 'INV' : adminRegRole === 'agent' ? 'AGE' : 'DIR') + '-' + Math.floor(100 + Math.random() * 900);
    const newMember: NgoMember = {
      id: uniqueId, name: adminRegName, role: adminRegRole, email: adminRegEmail,
      phone: adminRegPhone || '+225 00 00 00 00', organization: adminRegOrg,
      status: 'active', registeredDate: new Date().toISOString().split('T')[0],
    };
    const next = [...members, newMember];
    saveNgoMembers(next);
    setMembers(next);
    setAdminRegName(''); setAdminRegEmail(''); setAdminRegPhone('');
    triggerToast(`Membre enregistré ! ID: ${uniqueId}`);
    playSound();
  };

  const handleMemberLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authId.trim()) { addToast('error', 'Authentification', 'Entrez votre e-mail et votre identifiant.'); return; }
    const foundUser = members.find(
      (m) => m.id.toLowerCase() === authId.trim().toLowerCase() && m.email.toLowerCase() === authEmail.trim().toLowerCase(),
    );
    if (foundUser) {
      if (foundUser.status === 'inactive') { addToast('error', 'Compte inactif', 'Ce compte a été désactivé.'); return; }
      setCurrentUser(foundUser);
      setIsLoggedIn(true);
      if (['leadership', 'moderator', 'president'].includes(foundUser.role)) {
        setActiveTab('admin-desk');
      } else {
        setActiveTab('dashboard');
      }
      playSound();
    } else {
      addToast('error', 'Identifiants non reconnus', 'Vérifiez votre e-mail et identifiant auprès de votre responsable.');
    }
  };

  const handleLogout = () => { setIsLoggedIn(false); setCurrentUser(null); };

  return {
    isLoggedIn, setIsLoggedIn, authEmail, setAuthEmail, authId, setAuthId, currentUser, setCurrentUser,
    regName, setRegName, regEmail, setRegEmail, regPhone, setRegPhone,
    regOrg, setRegOrg, regRole, setRegRole, showRegistrationSuccess, setShowRegistrationSuccess,
    adminRegName, setAdminRegName, adminRegEmail, setAdminRegEmail,
    adminRegPhone, setAdminRegPhone, adminRegRole, setAdminRegRole, adminRegOrg, setAdminRegOrg,
    handleSelfRegistration, handleAdminRegisterMember, handleMemberLogin, handleLogout,
  };
}
