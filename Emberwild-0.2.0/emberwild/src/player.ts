import { Euler, PerspectiveCamera, Vector3 } from "three";
import type { GameMode, PlayerData, Settings } from "./types";
import { BlockId } from "./content";
import type { VoxelWorld } from "./voxelWorld";

export class PlayerController {
  readonly camera: PerspectiveCamera;
  readonly position = new Vector3();
  readonly velocity = new Vector3();
  yaw = 0;
  pitch = 0;
  onGround = false;
  inWater = false;
  flying = false;
  thirdPerson = false;
  stamina = 100;
  private readonly keys = new Set<string>();
  private jumpQueued = false;
  private pointerLocked = false;
  private canvas: HTMLCanvasElement | null = null;
  private settings: Settings;
  private mode: GameMode;
  private readonly euler = new Euler(0, 0, 0, "YXZ");
  private readonly forward = new Vector3();
  private readonly right = new Vector3();
  private readonly wish = new Vector3();
  private readonly previous = new Vector3();

  constructor(settings: Settings, mode: GameMode, data?: PlayerData) {
    this.settings = settings;
    this.mode = mode;
    this.camera = new PerspectiveCamera(settings.fov, innerWidth / innerHeight, 0.06, 700);
    if (data) {
      this.position.set(data.position.x, data.position.y, data.position.z);
      this.yaw = data.rotation.yaw;
      this.pitch = data.rotation.pitch;
      this.stamina = data.stamina;
    }
    this.flying = mode === "spectator";
    this.updateCamera();
  }

  attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    canvas.addEventListener("click", this.requestLock);
    document.addEventListener("pointerlockchange", this.onPointerLock);
    document.addEventListener("mousemove", this.onMouseMove);
    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("keyup", this.onKeyUp);
  }

  detach(): void {
    this.canvas?.removeEventListener("click", this.requestLock);
    document.removeEventListener("pointerlockchange", this.onPointerLock);
    document.removeEventListener("mousemove", this.onMouseMove);
    document.removeEventListener("keydown", this.onKeyDown);
    document.removeEventListener("keyup", this.onKeyUp);
    this.keys.clear();
  }

  setSettings(settings: Settings): void {
    this.settings = settings;
    this.camera.fov = settings.fov;
    this.camera.updateProjectionMatrix();
  }

  setMode(mode: GameMode): void {
    this.mode = mode;
    if (mode === "spectator") this.flying = true;
  }

  isPointerLocked(): boolean {
    return this.pointerLocked;
  }

  clearInput(): void {
    this.keys.clear();
    this.jumpQueued = false;
  }

  update(dt: number, world: VoxelWorld): number {
    this.previous.copy(this.position);
    const noClip = this.mode === "spectator";
    const feetBlock = world.getBlock(this.position.x, this.position.y + 0.2, this.position.z);
    const chestBlock = world.getBlock(this.position.x, this.position.y + 1.1, this.position.z);
    this.inWater = feetBlock === BlockId.Water || chestBlock === BlockId.Water;

    this.forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    this.wish.set(0, 0, 0);
    if (this.keys.has("KeyW")) this.wish.add(this.forward);
    if (this.keys.has("KeyS")) this.wish.sub(this.forward);
    if (this.keys.has("KeyD")) this.wish.add(this.right);
    if (this.keys.has("KeyA")) this.wish.sub(this.right);
    if (this.wish.lengthSq() > 0) this.wish.normalize();

    const sprinting = this.keys.has("ShiftLeft") && this.wish.lengthSq() > 0 && this.stamina > 5;
    const crouching = this.keys.has("ControlLeft") || this.keys.has("KeyC");
    const speed = this.flying ? 9 : crouching ? 2.2 : sprinting ? 7.1 : 4.5;
    if (sprinting && !this.flying) this.stamina = Math.max(0, this.stamina - dt * 16);
    else this.stamina = Math.min(100, this.stamina + dt * 10);

    const responsiveness = this.onGround || this.flying || this.inWater ? 14 : 4.2;
    const blend = 1 - Math.exp(-responsiveness * dt);
    this.velocity.x += (this.wish.x * speed - this.velocity.x) * blend;
    this.velocity.z += (this.wish.z * speed - this.velocity.z) * blend;

    if (this.flying) {
      let vertical = 0;
      if (this.keys.has("Space")) vertical += speed;
      if (this.keys.has("ControlLeft") || this.keys.has("KeyC")) vertical -= speed;
      this.velocity.y += (vertical - this.velocity.y) * blend;
    } else if (this.inWater) {
      this.velocity.y = Math.max(-3, this.velocity.y - 5 * dt);
      if (this.keys.has("Space")) this.velocity.y += 9 * dt;
    } else {
      this.velocity.y = Math.max(-32, this.velocity.y - 23 * dt);
      if (this.jumpQueued && this.onGround) {
        this.velocity.y = 8.2;
        this.onGround = false;
      }
    }
    this.jumpQueued = false;

    if (noClip) {
      this.position.addScaledVector(this.velocity, dt);
    } else {
      this.moveWithCollision(world, dt);
    }
    this.updateCamera();
    return Math.hypot(this.position.x - this.previous.x, this.position.z - this.previous.z);
  }

  viewRay(): { origin: Vector3; direction: Vector3 } {
    const origin = new Vector3(this.position.x, this.position.y + 1.62, this.position.z);
    const direction = new Vector3(0, 0, -1).applyEuler(this.euler.set(this.pitch, this.yaw, 0));
    return { origin, direction };
  }

  respawn(x: number, y: number, z: number): void {
    this.position.set(x, y, z);
    this.velocity.set(0, 0, 0);
    this.pitch = 0;
    this.updateCamera();
  }

  resize(width: number, height: number): void {
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
  }

  private moveWithCollision(world: VoxelWorld, dt: number): void {
    const dx = this.velocity.x * dt;
    const dz = this.velocity.z * dt;
    const dy = this.velocity.y * dt;

    this.position.x += dx;
    if (this.collides(world, this.position)) {
      this.position.x -= dx;
      this.velocity.x = 0;
    }

    this.position.z += dz;
    if (this.collides(world, this.position)) {
      this.position.z -= dz;
      this.velocity.z = 0;
    }

    this.position.y += dy;
    if (this.collides(world, this.position)) {
      this.position.y -= dy;
      if (dy < 0) this.onGround = true;
      this.velocity.y = 0;
    } else {
      this.onGround = false;
    }
  }

  private collides(world: VoxelWorld, position: Vector3): boolean {
    const radius = 0.31;
    const minX = Math.floor(position.x - radius);
    const maxX = Math.floor(position.x + radius);
    const minY = Math.floor(position.y + 0.02);
    const maxY = Math.floor(position.y + 1.78);
    const minZ = Math.floor(position.z - radius);
    const maxZ = Math.floor(position.z + radius);
    for (let x = minX; x <= maxX; x += 1) {
      for (let y = minY; y <= maxY; y += 1) {
        for (let z = minZ; z <= maxZ; z += 1) {
          if (world.isSolid(x, y, z)) return true;
        }
      }
    }
    return false;
  }

  private updateCamera(): void {
    this.euler.set(this.pitch, this.yaw, 0);
    const eye = new Vector3(this.position.x, this.position.y + 1.62, this.position.z);
    if (this.thirdPerson) {
      const look = new Vector3(0, 0, -1).applyEuler(this.euler);
      this.camera.position.copy(eye).addScaledVector(look, -4).add(new Vector3(0, 1.1, 0));
      this.camera.lookAt(eye.clone().addScaledVector(look, 2));
    } else {
      this.camera.position.copy(eye);
      this.camera.rotation.copy(this.euler);
    }
  }

  private readonly requestLock = (): void => {
    if (this.canvas && document.pointerLockElement !== this.canvas) this.canvas.requestPointerLock();
  };

  private readonly onPointerLock = (): void => {
    this.pointerLocked = document.pointerLockElement === this.canvas;
    if (!this.pointerLocked) this.keys.clear();
  };

  private readonly onMouseMove = (event: MouseEvent): void => {
    if (!this.pointerLocked) return;
    const sensitivity = this.settings.sensitivity * 0.000025;
    this.yaw -= event.movementX * sensitivity;
    this.pitch -= event.movementY * sensitivity;
    this.pitch = Math.max(-Math.PI / 2 + 0.025, Math.min(Math.PI / 2 - 0.025, this.pitch));
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    this.keys.add(event.code);
    if (event.code === "Space" && !event.repeat) this.jumpQueued = true;
    if (event.code === "KeyF" && !event.repeat && (this.mode === "creative" || this.mode === "spectator")) {
      this.flying = !this.flying;
      this.velocity.y = 0;
    }
    if (event.code === "KeyV" && !event.repeat) this.thirdPerson = !this.thirdPerson;
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code);
  };
}
