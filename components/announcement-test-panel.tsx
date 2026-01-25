'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, CheckCircle, AlertTriangle, Loader2, RefreshCw } from 'lucide-react';

interface SystemCheck {
  [key: string]: string;
}

interface TestData {
  success: boolean;
  system: {
    botUrl: string;
    botStatus: string;
    botError: string | null;
    hasGreenApi: boolean;
    greenApiInstanceId: string;
  };
  database: {
    usersWithPhone: number;
    totalAnnouncements: number;
    currentUser: {
      id: string;
      name: string;
      email: string;
      phone: string;
    };
  };
  checks: SystemCheck;
}

export function AnnouncementTestPanel() {
  const [testData, setTestData] = useState<TestData | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [title, setTitle] = useState('Test ScoolGui → Bot WhatsApp');
  const [message, setMessage] = useState('Ceci est un message de test du système WhatsApp intégré à ScoolGui.');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Charger l'état au démarrage
  useEffect(() => {
    checkSystem();
  }, []);

  const checkSystem = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/announcements/test');
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Erreur de vérification');
      } else {
        setTestData(data);
      }
    } catch (err: any) {
      setError(err.message || 'Impossible de vérifier le système');
    } finally {
      setLoading(false);
    }
  };

  const sendTestAnnouncement = async () => {
    if (!title.trim() || !message.trim()) {
      setError('Titre et message obligatoires');
      return;
    }

    setSending(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/announcements/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          message,
          targetType: 'ALL'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || data.message || 'Erreur d\'envoi');
      } else {
        setSuccess(`✅ Annonce envoyée! ID: ${data.announcementId}`);
        setTitle('');
        setMessage('');
        // Rafraîchir les données
        setTimeout(() => checkSystem(), 2000);
      }
    } catch (err: any) {
      setError(err.message || 'Impossible d\'envoyer');
    } finally {
      setSending(false);
    }
  };

  const getCheckColor = (check: string): string => {
    if (check.includes('✅')) return 'text-green-600';
    if (check.includes('❌')) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getCheckIcon = (check: string) => {
    if (check.includes('✅')) return <CheckCircle className="w-4 h-4" />;
    if (check.includes('❌')) return <AlertTriangle className="w-4 h-4" />;
    return <AlertCircle className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">🧪 Test Bot WhatsApp</h1>
        <Button
          onClick={checkSystem}
          disabled={loading}
          variant="outline"
          size="sm"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
          ) : (
            <RefreshCw className="w-4 h-4 mr-2" />
          )}
          Actualiser
        </Button>
      </div>

      {/* État du Système */}
      {testData && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold">📊 État du Système</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Bot URL</p>
              <p className="font-mono text-sm">{testData.system.botUrl}</p>
              <span className={`inline-block mt-1 px-2 py-1 rounded text-xs font-semibold ${
                testData.system.botStatus === 'ONLINE'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {testData.system.botStatus}
              </span>
            </div>

            <div>
              <p className="text-sm text-gray-600">Green-API</p>
              <p className="font-mono text-sm">Instance: {testData.system.greenApiInstanceId}</p>
              <span className={`inline-block mt-1 px-2 py-1 rounded text-xs font-semibold ${
                testData.system.hasGreenApi
                  ? 'bg-green-100 text-green-800'
                  : 'bg-orange-100 text-orange-800'
              }`}>
                {testData.system.hasGreenApi ? 'Configuré' : 'Non configuré'}
              </span>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold mb-2">Utilisateur Actuel</p>
            <div className="text-sm space-y-1 bg-gray-50 p-3 rounded">
              <p><span className="font-semibold">Nom:</span> {testData.database.currentUser.name}</p>
              <p><span className="font-semibold">Email:</span> {testData.database.currentUser.email}</p>
              <p><span className="font-semibold">Téléphone:</span> {testData.database.currentUser.phone}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Checklist de Vérification */}
      {testData && (
        <Card className="p-6 space-y-4">
          <h2 className="text-xl font-semibold">✅ Checklist de Prérequis</h2>

          <div className="space-y-2">
            {Object.entries(testData.checks).map(([label, status]) => (
              <div key={label} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                {getCheckIcon(status)}
                <span className="flex-1">{label}</span>
                <span className={`font-mono text-sm font-semibold ${getCheckColor(status)}`}>
                  {status}
                </span>
              </div>
            ))}
          </div>

          <div className="text-xs text-gray-500 pt-2 border-t">
            <p>📊 Total: {testData.database.usersWithPhone} user(s) avec téléphone · {testData.database.totalAnnouncements} annonce(s)</p>
          </div>
        </Card>
      )}

      {/* Formulaire d'Envoi de Test */}
      <Card className="p-6 space-y-4">
        <h2 className="text-xl font-semibold">📢 Envoyer une Annonce de Test</h2>

        <div>
          <label className="text-sm font-semibold mb-2 block">Titre</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Titre de l'annonce"
            disabled={sending}
          />
        </div>

        <div>
          <label className="text-sm font-semibold mb-2 block">Message</label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Contenu du message WhatsApp"
            rows={4}
            disabled={sending}
          />
        </div>

        <Button
          onClick={sendTestAnnouncement}
          disabled={sending || !testData}
          className="w-full"
          size="lg"
        >
          {sending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Envoi en cours...
            </>
          ) : (
            <>
              📤 Envoyer l'Annonce de Test
            </>
          )}
        </Button>
      </Card>

      {/* Messages d'Erreur/Succès */}
      {error && (
        <Card className="p-4 border-red-200 bg-red-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-800">Erreur</p>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        </Card>
      )}

      {success && (
        <Card className="p-4 border-green-200 bg-green-50">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-green-800">Succès</p>
              <p className="text-sm text-green-700 mt-1">{success}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Guide Rapide */}
      <Card className="p-6 space-y-4 bg-blue-50 border-blue-200">
        <h2 className="text-lg font-semibold">📖 Guide de Test</h2>
        <div className="text-sm space-y-2">
          <p><strong>1.</strong> Vérifiez que tous les checks sont ✅</p>
          <p><strong>2.</strong> Assurez-vous d'avoir au moins 1 utilisateur avec un téléphone</p>
          <p><strong>3.</strong> Entrez un titre et un message de test</p>
          <p><strong>4.</strong> Cliquez sur "Envoyer l'Annonce de Test"</p>
          <p><strong>5.</strong> Vérifiez les logs du bot: <code className="bg-blue-100 px-2 py-1 rounded text-xs">http://localhost:3001</code></p>
          <p><strong>6.</strong> Vous devriez recevoir le message sur WhatsApp</p>
        </div>
      </Card>

      {/* État de Chargement */}
      {loading && !testData && (
        <Card className="p-6 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p>Vérification du système...</p>
        </Card>
      )}
    </div>
  );
}
