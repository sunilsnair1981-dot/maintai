
import { Machine, Alarm, CloudStatus, DiagnosisResult } from '../types';
import { INITIAL_MACHINES, MOCK_HISTORY } from '../constants';

class ApiService {
  private getBaseUrl(): string {
    const savedUrl = localStorage.getItem('maintai_prod_url');
    if (savedUrl) return savedUrl;
    
    return window.location.hostname === 'localhost' 
      ? 'http://localhost:8080' 
      : 'https://maintai-api-service-prod.a.run.app';
  }

  private isBackendAvailable = false;

  setProdUrl(url: string) {
    if (url) {
      const cleanUrl = url.replace(/\/$/, "");
      localStorage.setItem('maintai_prod_url', cleanUrl);
    } else {
      localStorage.removeItem('maintai_prod_url');
    }
  }

  async getCloudStatus(): Promise<CloudStatus[]> {
    const baseUrl = this.getBaseUrl();
    try {
      const response = await fetch(`${baseUrl}/health`, { 
        method: 'GET',
        signal: AbortSignal.timeout(4000) 
      });
      
      if (!response.ok) {
        this.isBackendAvailable = false;
        return [
          { service: 'Cloud Run', status: 'DEGRADED' },
          { service: 'Cloud SQL', status: 'OFFLINE' },
          { service: 'Cloud Storage', status: 'OFFLINE' }
        ];
      }
      
      const data = await response.json();
      this.isBackendAvailable = true;
      return data;
    } catch (err: any) {
      this.isBackendAvailable = false;
      // Provide more context on the failure
      const statusReason = err.name === 'TimeoutError' ? 'TIMEOUT' : 'UNREACHABLE';
      return [
        { service: 'Cloud Run', status: 'OFFLINE' },
        { service: 'Cloud SQL', status: 'OFFLINE' },
        { service: 'Cloud Storage', status: 'OFFLINE' }
      ];
    }
  }

  async uploadToGCS(file: File, path: 'manuals' | 'faults'): Promise<string> {
    if (!this.isBackendAvailable) {
      console.warn("Backend offline: Simulating upload with Base64");
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    }

    try {
      const response = await fetch(`${this.getBaseUrl()}/storage/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, contentType: file.type, folder: path })
      });
      const { uploadUrl, publicUrl } = await response.json();
      await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
      return publicUrl;
    } catch (err) {
      console.error("Upload failed, falling back to local simulation");
      return URL.createObjectURL(file);
    }
  }

  async getMachines(): Promise<Machine[]> {
    try {
      const res = await fetch(`${this.getBaseUrl()}/assets/machines`, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      const saved = localStorage.getItem('maint_machines');
      return saved ? JSON.parse(saved) : INITIAL_MACHINES;
    }
  }

  async saveMachine(machine: Machine): Promise<void> {
    const current = await this.getMachines();
    const exists = current.findIndex(m => m.id === machine.id);
    const updated = exists > -1 
      ? current.map(m => m.id === machine.id ? machine : m)
      : [machine, ...current];
    
    localStorage.setItem('maint_machines', JSON.stringify(updated));

    if (this.isBackendAvailable) {
      try {
        await fetch(`${this.getBaseUrl()}/assets/machines`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(machine)
        });
      } catch (e) {
        console.warn("Could not sync machine to cloud, saved locally.");
      }
    }
  }

  async processMachineManual(machineId: string): Promise<Machine> {
    if (!this.isBackendAvailable) {
      const machines = await this.getMachines();
      const m = machines.find(item => item.id === machineId);
      if (m) {
        const updated = {
          ...m,
          indexingStatus: 'COMPLETED' as const,
          lastIndexedAt: new Date().toISOString(),
          knowledgeTags: ['Hydraulics', 'Safety Protocols', 'Lubrication', 'Pressure Specs']
        };
        await this.saveMachine(updated);
        return updated;
      }
    }

    const res = await fetch(`${this.getBaseUrl()}/intelligence/index/${machineId}`, { method: 'POST' });
    return res.json();
  }

  async getHistory(): Promise<Alarm[]> {
    try {
      const res = await fetch(`${this.getBaseUrl()}/history/resolutions`, { signal: AbortSignal.timeout(3000) });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      const saved = localStorage.getItem('maint_history');
      return saved ? JSON.parse(saved) : MOCK_HISTORY;
    }
  }

  async recordResolution(alarm: Alarm): Promise<void> {
    const history = await this.getHistory();
    const updated = [alarm, ...history];
    localStorage.setItem('maint_history', JSON.stringify(updated));

    if (this.isBackendAvailable) {
      try {
        await fetch(`${this.getBaseUrl()}/history/resolutions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(alarm)
        });
      } catch (e) {
        console.warn("Could not sync resolution to cloud, saved locally.");
      }
    }
  }
}

export const apiService = new ApiService();
