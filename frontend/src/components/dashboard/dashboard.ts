import { Component } from '@angular/core';

interface FolderItem {
  name: string;
  dateModified: string;
  type: 'File Folder' | 'File';
  size: string;
  icon: string;
}

interface DriveItem {
  name: string;
  letter: string;
  totalGb: number;
  freeGb: number;
  usedPercent: number;
  dateModified: string;
  items: FolderItem[];
}
@Component({
  imports: [],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  viewMode: 'picture' | 'details' = 'picture';

  contextMenuVisible = false;
  contextMenuX = 0;
  contextMenuY = 0;

  drives: DriveItem[] = [
    {
      name: 'Local Disk',
      letter: 'C',
      totalGb: 120,
      freeGb: 42.5,
      usedPercent: 65,
      dateModified: '11/28/2026 09:15 AM',
      items: [
        { name: 'Program Files', dateModified: '11/20/2026 02:14 PM', type: 'File Folder', size: '18.4 GB', icon: '📁' },
        { name: 'Users', dateModified: '11/28/2026 08:40 AM', type: 'File Folder', size: '24.1 GB', icon: '📁' },
        { name: 'Windows', dateModified: '11/15/2026 11:05 AM', type: 'File Folder', size: '31.2 GB', icon: '📁' },
        { name: 'Downloads', dateModified: '11/27/2026 06:30 PM', type: 'File Folder', size: '3.8 GB', icon: '📁' }
      ]
    },
    {
      name: 'Data',
      letter: 'D',
      totalGb: 500,
      freeGb: 210.0,
      usedPercent: 58,
      dateModified: '11/27/2026 04:50 PM',
      items: [
        { name: 'Documents', dateModified: '11/26/2026 01:12 PM', type: 'File Folder', size: '4.2 GB', icon: '📁' },
        { name: 'Projects', dateModified: '11/28/2026 07:55 PM', type: 'File Folder', size: '12.6 GB', icon: '📁' },
        { name: 'Music', dateModified: '10/19/2026 09:20 PM', type: 'File Folder', size: '48.0 GB', icon: '📁' },
        { name: 'Videos', dateModified: '11/02/2026 03:45 PM', type: 'File Folder', size: '225.2 GB', icon: '📁' }
      ]
    },
    {
      name: 'Backups',
      letter: 'E',
      totalGb: 1000,
      freeGb: 95.2,
      usedPercent: 90,
      dateModified: '11/25/2026 11:00 PM',
      items: [
        { name: 'System_Backup', dateModified: '11/25/2026 11:00 PM', type: 'File Folder', size: '510.0 GB', icon: '📁' },
        { name: 'Archives', dateModified: '09/14/2026 05:10 PM', type: 'File Folder', size: '280.4 GB', icon: '📁' },
        { name: 'Photos_2004', dateModified: '08/03/2026 12:30 PM', type: 'File Folder', size: '114.4 GB', icon: '📁' }
      ]
    }
  ];

  activeDrive: DriveItem | null = null;
  folderPath: string[] = [];

  private subfolderItems: FolderItem[] = [
    { name: 'Subfolder 1', dateModified: '11/28/2026 10:00 AM', type: 'File Folder', size: '120 MB', icon: '📁' },
    { name: 'Subfolder 2', dateModified: '11/27/2026 04:15 PM', type: 'File Folder', size: '45 MB', icon: '📁' }
  ];

  get currentPath(): string {
    if (!this.activeDrive) {
      return 'My Computer';
    }
    if (this.folderPath.length === 0) {
      return `${this.activeDrive.letter}:\\`;
    }
    return `${this.activeDrive.letter}:\\${this.folderPath.join('\\')}`;
  }

  get currentItems(): FolderItem[] {
    if (!this.activeDrive) {
      return [];
    }
    if (this.folderPath.length > 0) {
      return this.subfolderItems;
    }
    return this.activeDrive.items;
  }

  openDrive(drive: DriveItem): void {
    this.activeDrive = drive;
    this.folderPath = [];
    this.closeContextMenu();
  }

  openItem(item: FolderItem): void {
    if (item.type === 'File Folder') {
      this.folderPath.push(item.name);
    }
    this.closeContextMenu();
  }

  goBack(): void {
    if (this.folderPath.length > 0) {
      this.folderPath.pop();
    } else {
      this.activeDrive = null;
    }
    this.closeContextMenu();
  }

  // PC Right-Click
  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.openContextMenuAt(event.clientX, event.clientY);
  }

  // Mobile 2-Finger Tap
  onTouchStart(event: TouchEvent): void {
    if (event.touches.length === 2) {
      event.preventDefault();
      const x = (event.touches[0].clientX + event.touches[1].clientX) / 2;
      const y = (event.touches[0].clientY + event.touches[1].clientY) / 2;
      this.openContextMenuAt(x, y);
    }
  }

  private openContextMenuAt(x: number, y: number): void {
    const menuWidth = 175;
    const menuHeight = 140;

    this.contextMenuX = Math.min(x, window.innerWidth - menuWidth);
    this.contextMenuY = Math.min(y, window.innerHeight - menuHeight);
    this.contextMenuVisible = true;
  }

  closeContextMenu(): void {
    this.contextMenuVisible = false;
  }

  setViewMode(mode: 'picture' | 'details'): void {
    this.viewMode = mode;
    this.closeContextMenu();
  }

  onAddFile(): void {
    // Empty/static placeholder for now
    this.closeContextMenu();
  }

  onNewFolder(): void {
    // Empty/static placeholder for now
    this.closeContextMenu();
  }
  changemode():void{
    this.setViewMode(this.viewMode === 'picture' ? 'details' : 'picture');
  }
}
