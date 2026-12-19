import { Component, signal } from '@angular/core';

interface FolderItem {
  name: string;
  dateModified: string;
  type: 'folder' | 'file';
  size: string;
  icon: string;
}

interface DriveItem {
  MountPoint: string;
  avail: string;
  FreeSpace: string;
  used: number;
}


@Component({
  imports: [],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  viewMode = signal<'picture' | 'details'>('picture');

  contextMenuVisible = false;
  contextMenuX = 0;
  contextMenuY = 0;

  Drives = signal<DriveItem[]> ([]);
  activeDrive = signal<DriveItem | null>(null);
  folderPath = signal<string[]>([]);

  currentItems = signal<FolderItem[]>([]);

  getFolders: string = '/api/get-folders';
  getDrives: string = '/api/get-drives';

  ngOnInit(): void {
    this.fetchDrives();
  };

  get currentPath(): string {
    if (!this.activeDrive()) {
      return 'My Computer';
    }
    if (this.folderPath().length === 0) {
      return `${this.activeDrive()?.MountPoint}\/`;
    }
    return `${this.activeDrive()?.MountPoint}\/${this.folderPath().join('\/')}`;
  }

  

  openDrive(drive: DriveItem): void {
    this.activeDrive.set(drive);
    this.folderPath.set([]);
    this.getFolderList().then(folders => {
      this.currentItems.set(folders);
      console.log(this.currentItems());
      console.log(`Current drive: ${this.activeDrive()?.MountPoint}`);
    });
    this.closeContextMenu();
  }

  openItem(item: FolderItem): void {
    if (item.type === 'folder') {
      this.folderPath.update(paths => [...paths, item.name]);
      this.getFolderList().then(folders => {
        this.currentItems.set(folders);
        console.log(this.currentItems());
        console.log(`Current path: ${this.currentPath}`);
      });
    }
    this.closeContextMenu();
  }

  goBack(): void {
    if (this.folderPath().length > 0) {
      this.folderPath.update(paths => paths.slice(0, -1));
      this.getFolderList().then(folders => {
        this.currentItems.set(folders);
        console.log(this.currentItems());
        console.log(`Current path: ${this.currentPath}`);
      });
    } else {
      this.activeDrive.set(null);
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
    this.viewMode.set(mode);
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

  fetchDrives = async () => {
    try {
      const response = await fetch(this.getDrives, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },  // Only include body if data is provided
        body: JSON.stringify({})  // Sending an empty object as the body
      }).then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      }).then(data => {
        //console.log('Fetched drives:', data);
        let items : DriveItem[] = [];
        data.drives.forEach((drive: any) => {
          let item : DriveItem = {
            MountPoint: drive.MountPoint,
            avail: drive.avail,
            FreeSpace: drive.free,
            used: parseFloat(drive.use)
          };
          console.log('Processed drive:', item);
          items.push(item);
        });
        this.Drives.set(items);
        //console.log('Processed drives:', this.Drives());
      });
    } catch (error) {
      console.error('Error fetching drives:', error);
    }
  };

  async fetchFolders (path: string) : Promise<FolderItem[]> {
    let folderList : FolderItem[] = [];
    try {
      const response = await fetch(this.getFolders, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },  // Only include body if data is provided
        body: JSON.stringify({"JSONpath": path})  // Sending the path as the body
      }).then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      }).then(data => {
        //console.log('Fetched folders:', data);
        if (!data.elements) {
          console.error('No folders found in the response:', data);
          folderList = [];
          return;
        }else{
          let items : FolderItem[] = [];
          data.elements.forEach((folder: any) => {
            let folderItem: FolderItem = {
              name: folder.nume,
              dateModified: this.formatNiceDate(folder.dataModificare),
              type: folder.tip,
              size: folder.marime,
              icon: this.getFileIcon(folder.nume, folder.tip)
            };
            items.push(folderItem);
          });
          folderList = items;
        }
        //console.log('Processed folders:', folderList);
      });
    } catch (error) {
      console.error('Error fetching folders:', error);
    }
    return folderList;
  };

  async getFolderList(name: string = "/"): Promise<FolderItem[]> {
    let folderList: FolderItem[] = [];
    let path: string = '';
    if (!this.activeDrive) {
      return folderList; // Return empty list if no active drive
    }
    if (this.folderPath().length > 0) {
      path = `${this.activeDrive()?.MountPoint}\/${this.folderPath().join('\/')}\/${name}`;
    }else {
      path = `${this.activeDrive()?.MountPoint}\/${name}`;
    }
    console.log(`Fetching files for path: ${path}`);
    
    folderList = await this.fetchFolders(path);
    //console.log('Fetched folders:', folderList);
    return folderList;
  }

  formatNiceDate(isoString: string, locale = undefined, timeZone = undefined): string {
    const date = new Date(isoString);

    if (Number.isNaN(date.getTime())) {
      return 'Invalid date';
    }

    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone,
    }).format(date);
  }
  private readonly EXTENSION_ICONS: Record<string, string> = {
    // Video
    mp4: '🎬',
    mkv: '🎬',
    avi: '🎬',
    mov: '🎬',
    webm: '🎬',
    wmv: '🎬',

    // Audio
    mp3: '🎵',
    wav: '🎵',
    flac: '🎵',
    ogg: '🎵',
    m4a: '🎵',

    // Images
    png: '🖼️',
    jpg: '🖼️',
    jpeg: '🖼️',
    gif: '🖼️',
    webp: '🖼️',
    svg: '🖼️',

    // Office & Documents
    doc: '📝',
    docx: '📝',
    odt: '📝',
    xls: '📊',
    xlsx: '📊',
    csv: '📊',
    ppt: '📽️',
    pptx: '📽️',
    pdf: '📕',
    txt: '📄',
    md: '📄',
    log: '📄',

    // 3D & CAD
    stl: '🧊',
    obj: '🧊',
    '3mf': '🧊',
    gcode: '🧊',
    fbx: '🧊',
    blend: '🧊',

    // Code & Config
    ts: '💻',
    js: '💻',
    py: '💻',
    java: '💻',
    c: '💻',
    cpp: '💻',
    cs: '💻',
    go: '💻',
    rs: '💻',
    sh: '💻',
    html: '💻',
    css: '💻',
    json: '💻',
    xml: '💻',
    yml: '💻',
    yaml: '💻',

    // Archives & Executables
    zip: '🗜️',
    rar: '🗜️',
    '7z': '🗜️',
    tar: '🗜️',
    gz: '🗜️',
    exe: '⚙️',
    msi: '⚙️',
    sh_pkg: '⚙️',
  };

  getFileIcon(name: string, type: string): string {
    if (type === 'folder' || type === 'File Folder') {
      return '📁';
    }

    const parts = name.toLowerCase().split('.');
    const ext = parts.length > 1 ? parts.pop()! : '';
    return this.EXTENSION_ICONS[ext] ?? '📄';
  }
}
