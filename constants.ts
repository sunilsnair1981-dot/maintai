
import { Alarm, Criticality, Machine } from './types';

export const INITIAL_MACHINES: Machine[] = [
  // Add required indexingStatus property to each machine to resolve type mismatch errors
  { id: 'M-001', name: 'CNC Milling Unit 04', make: 'Haas', modelNo: 'VF-2', year: 2021, indexingStatus: 'NONE' },
  { id: 'M-002', name: 'Hydraulic Press A2', make: 'Schuler', modelNo: 'HP-500', year: 2018, indexingStatus: 'NONE' },
  { id: 'M-003', name: 'Injection Molding M-9', make: 'Arburg', modelNo: 'Allrounder', year: 2022, indexingStatus: 'NONE' },
  { id: 'M-004', name: 'Conveyor System Line 1', make: 'FlexLink', modelNo: 'X45', year: 2019, indexingStatus: 'NONE' },
  { id: 'M-005', name: 'Rotary Kiln 3', make: 'Metso', modelNo: 'RK-400', year: 2015, indexingStatus: 'NONE' },
  { id: 'M-006', name: 'Air Compressor Primary', make: 'Atlas Copco', modelNo: 'GA37', year: 2020, indexingStatus: 'NONE' },
  { id: 'M-007', name: 'Industrial Boiler B-12', make: 'Cleaver-Brooks', modelNo: 'CB-700', year: 2017, indexingStatus: 'NONE' }
];

export const MOCK_ALARMS: Alarm[] = [
  {
    id: 'ALM-001',
    machineName: 'Hydraulic Press A2',
    alarmText: 'Low Fluid Pressure Detected',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    criticality: Criticality.CRITICAL,
    status: 'ACTIVE'
  },
  {
    id: 'ALM-002',
    machineName: 'CNC Milling Unit 04',
    alarmText: 'Spindle Overheat Warning',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    criticality: Criticality.WARNING,
    status: 'ACTIVE'
  },
  {
    id: 'ALM-003',
    machineName: 'Air Compressor Primary',
    alarmText: 'Service Interval Exceeded',
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    criticality: Criticality.INFO,
    status: 'ACKNOWLEDGED'
  }
];

export const MOCK_HISTORY: Alarm[] = [
  {
    id: 'ALM-998',
    machineName: 'Conveyor System Line 1',
    alarmText: 'Belt Slippage Detected',
    timestamp: '2023-10-24T14:30:00Z',
    criticality: Criticality.WARNING,
    status: 'RESOLVED'
  },
  {
    id: 'ALM-997',
    machineName: 'Rotary Kiln 3',
    alarmText: 'Vibration Level High',
    timestamp: '2023-10-23T09:15:00Z',
    criticality: Criticality.CRITICAL,
    status: 'RESOLVED'
  }
];
