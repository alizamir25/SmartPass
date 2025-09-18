import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, Key, Lock } from 'lucide-react';
import PasswordGenerator from './PasswordGenerator';
import PasswordManager from './PasswordManager';

const SmartPassApp = () => {
  const [activeTab, setActiveTab] = useState('generate');

  return (
    <div className="extension-popup bg-gradient-security">
      {/* Header */}
      <div className="bg-gradient-primary p-4 shadow-primary">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary-foreground" />
          <h1 className="text-lg font-bold text-primary-foreground">SmartPass Generator</h1>
        </div>
        <p className="text-sm text-primary-foreground/80 mt-1">
          Secure password generation & management
        </p>
      </div>

      {/* Navigation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-card/50 backdrop-blur-sm mx-4 mt-4">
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
        </TabsList>

        <TabsContent value="generate" className="mt-4 px-4 pb-4">
          <PasswordGenerator />
        </TabsContent>

        <TabsContent value="manage" className="mt-4 px-4 pb-4">
          <PasswordManager />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SmartPassApp;