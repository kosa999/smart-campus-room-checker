import type { Room, Booking } from './types';

export const SAMPLE_ROOMS: Room[] = [
  { id: 'r1', name: 'A-101', building: 'Engineering Block', capacity: 40, blocked: false },
  { id: 'r2', name: 'A-102', building: 'Engineering Block', capacity: 30, blocked: false },
  { id: 'r3', name: 'B-201', building: 'Science Block',  capacity: 50, blocked: false },
  { id: 'r4', name: 'B-202', building: 'Science Block',  capacity: 25, blocked: true  },
  { id: 'r5', name: 'C-301', building: 'Library Wing',   capacity: 20, blocked: false },
];

export const SAMPLE_BOOKINGS: Booking[] = [
  { id: 'b1', roomId: 'r1', start: 9 * 60,  end: 10 * 60, bookedBy: 'Dr. Smith' },
  { id: 'b2', roomId: 'r1', start: 10 * 60 + 30, end: 11 * 60 + 30, bookedBy: 'Dr. Brown' },
  { id: 'b4', roomId: 'r1', start: 14 * 60, end: 15 * 60, bookedBy: 'Prof. Lee' },
  { id: 'b5', roomId: 'r2', start: 11 * 60, end: 12 * 60, bookedBy: 'Dr. Patel' },
  { id: 'b6', roomId: 'r3', start: 13 * 60, end: 14 * 60 + 30, bookedBy: 'Prof. Garcia' },
  { id: 'b7', roomId: 'r5', start: 8 * 60,  end: 9 * 60 + 30, bookedBy: 'Dr. Chen' },
];
