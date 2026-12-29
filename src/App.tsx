import React, { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TeaAppProvider, useTeaApp } from './context/TeaAppContext';
import { AppShell } from './components/AppShell';
import { HomeDashboard } from './components/HomeDashboard';
import { TeaLibraryView } from './components/TeaLibraryView';
import { TeaDetailView } from './components/TeaDetailView';
import { PrepareTeaView } from './components/PrepareTeaView';
import { AddCupView } from './components/AddCupView';
import { ProgressHistoryView } from './components/ProgressHistoryView';
import { ProfileView } from './components/ProfileView';
import type { AppTab, TeaLogRecord } from './types/tea';

type SubView =
  | { kind: 'none' }
  | { kind: 'teaDetail'; teaId: string }
  | { kind: 'prepare'; teaId?: string };

function TeaTrackerApp() {
  const { teas } = useTeaApp();
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [subView, setSubView] = useState<SubView>({ kind: 'none' });
  const [preselectedTeaId, setPreselectedTeaId] = useState<string | undefined>(undefined);
  const [editingLog, setEditingLog] = useState<TeaLogRecord | null>(null);

  const navigateTab = (tab: AppTab) => {
    setActiveTab(tab);
    setSubView({ kind: 'none' });
    if (tab !== 'add') {
      setEditingLog(null);
      setPreselectedTeaId(undefined);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAddCup = (teaId?: string) => {
    setEditingLog(null);
    setPreselectedTeaId(teaId);
    setSubView({ kind: 'none' });
    setActiveTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTeaDetail = (teaId: string) => {
    setActiveTab('teas');
    setSubView({ kind: 'teaDetail', teaId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPrepareTea = (teaId?: string) => {
    setActiveTab('teas');
    setSubView({ kind: 'prepare', teaId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditLog = (log: TeaLogRecord) => {
    setEditingLog(log);
    setPreselectedTeaId(log.isOtherTea ? undefined : log.teaId);
    setSubView({ kind: 'none' });
    setActiveTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedDetailTea =
    subView.kind === 'teaDetail' ? teas.find((t) => t.id === subView.teaId) : undefined;

  return (
    <AppShell activeTab={activeTab} onSelectTab={navigateTab}>
      {activeTab === 'home' && (
        <HomeDashboard
          onOpenAddCup={openAddCup}
          onOpenTeaDetail={openTeaDetail}
          onOpenTeas={() => navigateTab('teas')}
          onOpenPrepareTea={openPrepareTea}
          onOpenProgress={() => navigateTab('progress')}
        />
      )}

      {activeTab === 'teas' && subView.kind === 'teaDetail' && selectedDetailTea && (
        <TeaDetailView
          tea={selectedDetailTea}
          onBack={() => setSubView({ kind: 'none' })}
          onPrepare={(id) => openPrepareTea(id)}
          onLog={(id) => openAddCup(id)}
        />
      )}

      {activeTab === 'teas' && subView.kind === 'prepare' && (
        <PrepareTeaView
          initialTeaId={subView.teaId}
          onBack={() => setSubView({ kind: 'none' })}
          onLogTea={(id) => openAddCup(id)}
        />
      )}

      {activeTab === 'teas' && (subView.kind === 'none' || (subView.kind === 'teaDetail' && !selectedDetailTea)) && (
        <TeaLibraryView
          onSelectTea={openTeaDetail}
          onPrepareTea={openPrepareTea}
          onLogTea={openAddCup}
        />
      )}

      {activeTab === 'add' && (
        <AddCupView
          preselectedTeaId={preselectedTeaId}
          editingLog={editingLog}
          onSaved={() => {
            const wasEditing = Boolean(editingLog);
            setEditingLog(null);
            setPreselectedTeaId(undefined);
            setActiveTab(wasEditing ? 'progress' : 'home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onCancel={() => {
            setEditingLog(null);
            setActiveTab('progress');
          }}
          onOpenPrepareTea={openPrepareTea}
        />
      )}

      {activeTab === 'progress' && (
        <ProgressHistoryView
          onEditLog={openEditLog}
          onAddCup={() => openAddCup()}
        />
      )}

      {activeTab === 'profile' && <ProfileView />}
    </AppShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TeaAppProvider>
        <TeaTrackerApp />
      </TeaAppProvider>
    </ErrorBoundary>
  );
}
