import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Key, Lock, Settings } from 'lucide-react';
import PasswordGenerator from './PasswordGenerator';
import PasswordManager from './PasswordManager';
import ThemeSettings from './ThemeSettings';

const SmartPassApp = () => {
  const [activeTab, setActiveTab] = useState('generate');

  return (
    <div className="extension-popup bg-gradient-security flex flex-col h-full">
      {/* Header */}
      <div className="bg-gradient-primary p-4 shadow-primary flex-shrink-0">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary-foreground" />
          <h1 className="text-lg font-bold text-primary-foreground">SmartPass Generator</h1>
        </div>
        <p className="text-sm text-primary-foreground/80 mt-1">
          Secure password generation & management
        </p>
      </div>

      {/* Navigation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col flex-1 min-h-0">
        <TabsList className="grid w-full grid-cols-3 bg-card/50 backdrop-blur-sm mx-4 mt-4 flex-shrink-0">
          <TabsTrigger 
            value="generate" 
            className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Key className="w-4 h-4" />
            Generate
          </TabsTrigger>
          <TabsTrigger 
            value="manage" 
            className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Lock className="w-4 h-4" />
            Saved
          </TabsTrigger>
          <TabsTrigger 
            value="settings" 
            className="flex items-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            <Settings className="w-4 h-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="mt-4 px-4 pb-4 flex-1 overflow-y-auto">
          <PasswordGenerator />
        </TabsContent>

        <TabsContent value="manage" className="mt-4 px-4 pb-4 flex-1 overflow-y-auto">
          <PasswordManager />
        </TabsContent>

        <TabsContent value="settings" className="mt-4 px-4 pb-4 flex-1 overflow-y-auto">
          <ThemeSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SmartPassApp;