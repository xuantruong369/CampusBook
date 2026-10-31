import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  DoorOpen,
  Eye,
  LoaderCircle,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  Wrench,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SidebarInset } from "@/components/ui/sidebar";
import { Textarea } from "@/components/ui/textarea";
import {
  FACILITY_BOOKING_TYPE,
  FACILITY_STATUS,
  FACILITY_TYPE,
} from "@/constants";
import type {
  FacilityBookingType,
  FacilityStatus,
  FacilityType,
  LocationStatus,
  LocationType,
} from "@/constants";
import { api } from "@/lib/api";
import { roomService } from "@/services/room.service";
import type {
  RoomCreateRequest,
  RoomUpdateRequest,
} from "@/types/api/room";
import type { ApiResponse } from "@/types/api";

const PAGE_SIZE = 9;

interface LocationOption {
  id: string;
  code: string;
  name: string;
  type: LocationType;
  status: LocationStatus;
  description: string | null;
}

interface FloorOption {
  id: string;
  floorNumber: number;
}

interface EquipmentItem {
  id: string;
  name: string;
  quantity: number;
  description: string | null;
}

interface RoomRecord {
  id: string;
  code: string;
  name: string;
  type: FacilityType;
  capacity: number | null;
  bookingType: FacilityBookingType;
  status: FacilityStatus;
  description: string | null;
  location: LocationOption | null;
  floor: FloorOption | null;
  equipments: EquipmentItem[];
}

interface RoomListPayload {
  rooms: Array<{ id: string; name: string; status: FacilityStatus }>;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface RoomFormValues {
  locationId: string;
  floorId: string;
  code: string;
  name: string;
  type: FacilityType;
  capacity: string;
  bookingType: FacilityBookingType;
  status: FacilityStatus;
  description: string;
}

const initialForm: RoomFormValues = {
  locationId: "",
  floorId: "",
  code: "",
  name: "",
  type: FACILITY_TYPE.CLASSROOM,
  capacity: "",
  bookingType: FACILITY_BOOKING_TYPE.AUTO,
  status: FACILITY_STATUS.ACTIVE,
  description: "",
};

const typeLabels: Record<FacilityType, string> = {
  CLASSROOM: "Phòng học",
  LAB: "Phòng thực hành",
  HALL: "Hội trường",
  FOOTBALL_FIELD: "Sân bóng",
  BADMINTON_COURT: "Sân cầu lông",
  BASKETBALL_COURT: "Sân bóng rổ",
  OTHER: "Khác",
};

const bookingTypeLabels: Record<FacilityBookingType, string> = {
  AUTO: "Tự động xác nhận",
  APPROVAL: "Chờ Admin phê duyệt",
};

const statusLabels: Record<FacilityStatus, string> = {
  ACTIVE: "Đang hoạt động",
  MAINTENANCE: "Đang bảo trì",
  INACTIVE: "Ngừng hoạt động",
};

const statusBadgeClasses: Record<FacilityStatus, string> = {
  ACTIVE:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400",
  MAINTENANCE:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400",
  INACTIVE:
    "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isLocationOption = (value: unknown): value is LocationOption =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.code === "string" &&
  typeof value.name === "string" &&
  (value.type === "BUILDING" || value.type === "OUTDOOR") &&
  (value.status === "ACTIVE" || value.status === "INACTIVE") &&
  (typeof value.description === "string" || value.description === null);

const isFloorOption = (value: unknown): value is FloorOption =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.floorNumber === "number";

const isEquipmentItem = (value: unknown): value is EquipmentItem =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.quantity === "number" &&
  (typeof value.description === "string" || value.description === null);

const isRoomRecord = (value: unknown): value is RoomRecord =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.code === "string" &&
  typeof value.name === "string" &&
  Object.values(FACILITY_TYPE).some((type) => type === value.type) &&
  Object.values(FACILITY_BOOKING_TYPE).some(
    (bookingType) => bookingType === value.bookingType,
  ) &&
  Object.values(FACILITY_STATUS).some((status) => status === value.status) &&
  (typeof value.capacity === "number" || value.capacity === null) &&
  (typeof value.description === "string" || value.description === null) &&
  (value.location === null || isLocationOption(value.location)) &&
  (value.floor === null || isFloorOption(value.floor)) &&
  Array.isArray(value.equipments) &&
  value.equipments.every(isEquipmentItem);

const isRoomListPayload = (value: unknown): value is RoomListPayload =>
  isRecord(value) &&
  Array.isArray(value.rooms) &&
  value.rooms.every(
    (room) =>
      isRecord(room) &&
      typeof room.id === "string" &&
      typeof room.name === "string" &&
      (room.status === "ACTIVE" ||
        room.status === "MAINTENANCE" ||
        room.status === "INACTIVE"),
  ) &&
  isRecord(value.pagination) &&
  typeof value.pagination.page === "number" &&
  typeof value.pagination.limit === "number" &&
  typeof value.pagination.total === "number" &&
  typeof value.pagination.totalPages === "number";

const getErrorMessage = (error: unknown, fallback: string) => {
  if (
    axios.isAxiosError<{ message?: string }>(error) &&
    typeof error.response?.data?.message === "string"
  ) {
    return error.response.data.message;
  }

  return fallback;
};

export function AdminRoomListPage() {
  const requestId = useRef(0);
  const [rooms, setRooms] = useState<RoomRecord[]>([]);
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [floors, setFloors] = useState<FloorOption[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRooms, setTotalRooms] = useState(0);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FacilityStatus | "ALL">(
    "ALL",
  );
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [locationsError, setLocationsError] = useState<string | null>(null);
  const [floorsError, setFloorsError] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<RoomRecord | null>(null);
  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingRoom, setEditingRoom] = useState<RoomRecord | null>(null);
  const [roomForm, setRoomForm] = useState<RoomFormValues>(initialForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [roomToDeactivate, setRoomToDeactivate] = useState<RoomRecord | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFloorsLoading, setIsFloorsLoading] = useState(false);

  const loadLocations = useCallback(async () => {
    try {
      const response =
        await api.get<ApiResponse<LocationOption[]>>("/locations");

      if (!response.data.success || !Array.isArray(response.data.data)) {
        throw new Error("Location response did not contain a list");
      }

      if (!response.data.data.every(isLocationOption)) {
        throw new Error("Location response has an invalid shape");
      }

      setLocations(response.data.data);
      setLocationsError(null);
    } catch (error) {
      console.error("Failed to load locations:", error);
      setLocationsError(
        getErrorMessage(error, "Không thể tải danh sách địa điểm."),
      );
    }
  }, []);

  const loadRooms = useCallback(
    async (
      currentPage = page,
      keyword = debouncedSearch,
      status = statusFilter,
    ) => {
      const currentRequestId = ++requestId.current;
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await roomService.roomList({
          page: String(currentPage),
          limit: String(PAGE_SIZE),
          keyword: keyword || undefined,
          status: status === "ALL" ? undefined : status,
        });

        const payload: unknown = response.data;
        if (!response.success || !isRoomListPayload(payload)) {
          throw new Error("Room list response has an invalid shape");
        }

        const records = await Promise.all(
          payload.rooms.map(async (room) => {
            const detailResponse = await roomService.roomDetail(room.id);
            const detail: unknown = detailResponse.data;

            if (!detailResponse.success || !isRoomRecord(detail)) {
              throw new Error(`Room detail response missing for ${room.id}`);
            }

            return detail;
          }),
        );

        if (currentRequestId === requestId.current) {
          setRooms(records);
          setTotalRooms(payload.pagination.total);
          setTotalPages(payload.pagination.totalPages);
          setPage(payload.pagination.page);
        }
      } catch (error) {
        console.error("Failed to load rooms:", error);
        if (currentRequestId === requestId.current) {
          setRooms([]);
          setLoadError(
            getErrorMessage(error, "Không thể tải danh sách phòng."),
          );
        }
      } finally {
        if (currentRequestId === requestId.current) {
          setIsLoading(false);
        }
      }
    },
    [debouncedSearch, page, statusFilter],
  );

  useEffect(() => {
    let isActive = true;
    queueMicrotask(() => {
      if (isActive) {
        void loadLocations();
      }
    });

    return () => {
      isActive = false;
    };
  }, [loadLocations]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let isActive = true;
    queueMicrotask(() => {
      if (isActive) {
        void loadRooms();
      }
    });

    return () => {
      isActive = false;
    };
  }, [loadRooms]);

  useEffect(
    () => () => {
      requestId.current += 1;
    },
    [],
  );

  useEffect(() => {
    if (!roomForm.locationId) {
      return;
    }

    let isActive = true;
    queueMicrotask(() => {
      if (!isActive) {
        return;
      }

      setIsFloorsLoading(true);
      setFloors([]);
      setFloorsError(null);

      const loadLocationFloors = async () => {
        try {
          const response = await api.get<ApiResponse<FloorOption[]>>(
            `/locations/${roomForm.locationId}/floors`,
          );

          if (!response.data.success || !Array.isArray(response.data.data)) {
            throw new Error("Floor response did not contain a list");
          }

          if (!response.data.data.every(isFloorOption)) {
            throw new Error("Floor response has an invalid shape");
          }

          if (isActive) {
            setFloors(response.data.data);
          }
        } catch (error) {
          console.error("Failed to load location floors:", error);
          if (isActive) {
            setFloors([]);
            setFloorsError(
              getErrorMessage(error, "Không thể tải danh sách tầng."),
            );
          }
        } finally {
          if (isActive) {
            setIsFloorsLoading(false);
          }
        }
      };

      void loadLocationFloors();
    });

    return () => {
      isActive = false;
    };
  }, [roomForm.locationId]);

  const activeRoomCount = useMemo(
    () => rooms.filter((room) => room.status === FACILITY_STATUS.ACTIVE).length,
    [rooms],
  );

  const handleOpenCreate = () => {
    setEditingRoom(null);
    setRoomForm(initialForm);
    setFormError(null);
    setFormMode("create");
  };

  const handleOpenEdit = async (room: RoomRecord) => {
    setFormError(null);
    try {
      const response = await roomService.roomDetail(room.id);
      const detail: unknown = response.data;

      if (!response.success || !isRoomRecord(detail)) {
        throw new Error("Room detail response did not contain valid data");
      }

      setEditingRoom(detail);
      setRoomForm({
        locationId: detail.location?.id ?? "",
        floorId: detail.floor?.id ?? "",
        code: detail.code,
        name: detail.name,
        type: detail.type,
        capacity: detail.capacity === null ? "" : String(detail.capacity),
        bookingType: detail.bookingType,
        status: detail.status,
        description: detail.description ?? "",
      });
      setFormMode("edit");
    } catch (error) {
      console.error("Failed to load room for editing:", error);
      toast.error(getErrorMessage(error, "Không thể tải chi tiết phòng."));
    }
  };

  const handleSaveRoom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!roomForm.locationId) {
      setFormError("Vui lòng chọn địa điểm.");
      return;
    }

    if (!roomForm.code.trim() || !roomForm.name.trim()) {
      setFormError("Vui lòng nhập mã phòng và tên phòng.");
      return;
    }

    const capacity = roomForm.capacity.trim()
      ? Number(roomForm.capacity)
      : null;
    if (
      capacity !== null &&
      (!Number.isInteger(capacity) || capacity <= 0)
    ) {
      setFormError("Sức chứa phải là số nguyên lớn hơn 0.");
      return;
    }

    setIsSaving(true);
    try {
      if (formMode === "create") {
        const body: RoomCreateRequest = {
          locationId: roomForm.locationId,
          floorId: roomForm.floorId || null,
          code: roomForm.code.trim(),
          name: roomForm.name.trim(),
          type: roomForm.type,
          bookingType: roomForm.bookingType,
          description: roomForm.description.trim() || null,
        };
        if (capacity !== null) {
          body.capacity = capacity;
        }
        const response = await roomService.roomCreate(body);

        if (!response.success || !response.data) {
          throw new Error("Room create response did not contain data");
        }

        toast.success("Thêm phòng thành công.");
        setFormMode(null);
        setPage(1);
        void loadRooms(1, debouncedSearch, statusFilter);
      } else if (editingRoom) {
        const body: RoomUpdateRequest = {
          locationId: roomForm.locationId,
          code: roomForm.code.trim(),
          name: roomForm.name.trim(),
          type: roomForm.type,
          bookingType: roomForm.bookingType,
          status: roomForm.status,
          description: roomForm.description.trim() || null,
        };
        const mustClearFloor =
          editingRoom.floor !== null && roomForm.floorId === "";
        const mustClearCapacity =
          editingRoom.capacity !== null && roomForm.capacity.trim() === "";

        if (roomForm.floorId) {
          body.floorId = roomForm.floorId;
        }
        if (capacity !== null) {
          body.capacity = capacity;
        }

        if (mustClearFloor || mustClearCapacity) {
          const response = await api.put<ApiResponse<unknown>>(
            `/rooms/${editingRoom.id}`,
            {
              ...body,
              ...(mustClearFloor ? { floorId: null } : {}),
              ...(mustClearCapacity ? { capacity: null } : {}),
            },
          );

          if (!response.data.success) {
            throw new Error("Room update failed");
          }
        } else {
          const response = await roomService.roomUpdate(
            editingRoom.id,
            body,
          );

          if (!response.success || !response.data) {
            throw new Error("Room update response did not contain data");
          }
        }

        toast.success("Cập nhật phòng thành công.");
        setFormMode(null);
        void loadRooms(page, debouncedSearch, statusFilter);
      }
    } catch (error) {
      console.error("Failed to save room:", error);
      setFormError(
        getErrorMessage(
          error,
          formMode === "create"
            ? "Không thể thêm phòng. Vui lòng kiểm tra thông tin."
            : "Không thể cập nhật phòng. Vui lòng thử lại.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeactivateRoom = async () => {
    if (!roomToDeactivate) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await roomService.roomDelete(roomToDeactivate.id);

      if (!response.success || !response.data) {
        throw new Error("Room deactivation response did not contain data");
      }

      const result = response.data;
      toast.success(
        result.cancelledBookingCount > 0
          ? `Đã ngừng phòng và hủy ${result.cancelledBookingCount} lịch đặt sắp tới.`
          : "Đã ngừng sử dụng phòng.",
      );
      setRoomToDeactivate(null);
      void loadRooms();
    } catch (error) {
      console.error("Failed to deactivate room:", error);
      toast.error(getErrorMessage(error, "Không thể ngừng sử dụng phòng."));
    } finally {
      setIsDeleting(false);
    }
  };

  const updateForm = <K extends keyof RoomFormValues>(
    key: K,
    value: RoomFormValues[K],
  ) => {
    setRoomForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <SidebarInset>
      <SiteHeader title="Quản lý phòng" />

      <main className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Quản lý phòng
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Xem danh sách, cập nhật thông tin và quản lý trạng thái phòng.
            </p>
          </div>
          <Button className="w-full sm:w-auto" onClick={handleOpenCreate}>
            <Plus className="size-4" />
            Thêm phòng
          </Button>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">Tổng số phòng</p>
                  <p className="text-3xl font-bold tracking-tight">
                    {isLoading ? "—" : totalRooms}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Theo bộ lọc hiện tại
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/40">
                  <DoorOpen className="size-5 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Đang hoạt động trên trang
                  </p>
                  <p className="text-3xl font-bold tracking-tight">
                    {isLoading ? "—" : activeRoomCount}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Tối đa {PAGE_SIZE} phòng mỗi trang
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
                  <Check className="size-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader className="gap-4 border-b pb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="size-5 text-primary" />
                  Danh sách phòng
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tìm phòng, xem thông tin và thao tác quản lý.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                disabled={isLoading}
                onClick={() => void loadRooms()}
              >
                <RefreshCw
                  className={`size-4 ${isLoading ? "animate-spin" : ""}`}
                />
                Làm mới
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Tìm theo tên hoặc mã phòng..."
                  className="pl-9"
                  aria-label="Tìm phòng"
                />
              </div>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(
                      event.target.value as FacilityStatus | "ALL",
                    );
                    setPage(1);
                  }}
                  className="h-8 w-full appearance-none rounded-lg border border-input bg-background px-3 pr-9 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-label="Lọc theo trạng thái phòng"
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value={FACILITY_STATUS.ACTIVE}>Đang hoạt động</option>
                  <option value={FACILITY_STATUS.MAINTENANCE}>Đang bảo trì</option>
                  <option value={FACILITY_STATUS.INACTIVE}>Ngừng hoạt động</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-5 pt-5">
            {loadError ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-5 py-12 text-center">
                <DoorOpen className="size-8 text-muted-foreground" />
                <p role="alert" className="text-sm text-destructive">
                  {loadError}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void loadRooms()}
                >
                  Thử tải lại
                </Button>
              </div>
            ) : isLoading ? (
              <div className="flex min-h-52 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
                <LoaderCircle className="size-6 animate-spin text-primary" />
                Đang tải danh sách phòng...
              </div>
            ) : rooms.length === 0 ? (
              <div className="rounded-xl border border-dashed px-6 py-12 text-center">
                <DoorOpen className="mx-auto size-8 text-muted-foreground" />
                <h2 className="mt-3 font-medium">Không tìm thấy phòng</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Thử thay đổi từ khóa hoặc bộ lọc trạng thái.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {rooms.map((room) => (
                  <article
                    key={room.id}
                    className="flex h-full flex-col rounded-xl border bg-card p-4 transition-shadow hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <DoorOpen className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <h2 className="truncate font-semibold">{room.name}</h2>
                          <p className="text-sm text-muted-foreground">
                            {room.code}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={statusBadgeClasses[room.status]}
                      >
                        {statusLabels[room.status]}
                      </Badge>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge variant="secondary">{typeLabels[room.type]}</Badge>
                      <Badge variant="outline">
                        {bookingTypeLabels[room.bookingType]}
                      </Badge>
                    </div>

                    <div className="mt-4 flex-1 space-y-2.5 text-sm text-muted-foreground">
                      <p className="flex items-start gap-2">
                        <MapPin className="mt-0.5 size-4 shrink-0" />
                        <span>
                          {room.location
                            ? `${room.location.name} (${room.location.code})`
                            : "Chưa có địa điểm"}
                          {room.floor
                            ? ` · Tầng ${room.floor.floorNumber}`
                            : ""}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Users className="size-4 shrink-0" />
                        {room.capacity === null
                          ? "Chưa cập nhật sức chứa"
                          : `${room.capacity} chỗ`}
                      </p>
                      <p className="flex items-start gap-2">
                        <Wrench className="mt-0.5 size-4 shrink-0" />
                        <span>
                          {room.equipments.length
                            ? room.equipments
                                .map(
                                  (equipment) =>
                                    `${equipment.name} ×${equipment.quantity}`,
                                )
                                .join(", ")
                            : "Chưa có thiết bị"}
                        </span>
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => setSelectedRoom(room)}
                      >
                        <Eye className="size-4" />
                        Chi tiết
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => void handleOpenEdit(room)}
                      >
                        <Pencil className="size-4" />
                        Sửa
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label={`Ngừng sử dụng ${room.name}`}
                        title="Ngừng sử dụng phòng"
                        disabled={room.status !== FACILITY_STATUS.ACTIVE}
                        onClick={() => setRoomToDeactivate(room)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!loadError && totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Trang {page} / {totalPages} · {totalRooms} phòng
                </p>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isLoading || page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    <ArrowLeft className="size-4" />
                    Trước
                  </Button>
                  <span className="min-w-20 text-center text-sm text-muted-foreground">
                    {page} / {totalPages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isLoading || page >= totalPages}
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                  >
                    Sau
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog
        open={formMode !== null}
        onOpenChange={(open) => {
          if (!open && !isSaving) {
            setFormMode(null);
            setFormError(null);
          }
        }}
      >
        {formMode && (
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {formMode === "create" ? "Thêm phòng mới" : "Cập nhật phòng"}
              </DialogTitle>
              <DialogDescription>
                Nhập thông tin phòng theo dữ liệu quản lý cơ sở vật chất.
              </DialogDescription>
            </DialogHeader>

            <form className="space-y-4" onSubmit={handleSaveRoom}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">
                  Mã phòng
                  <Input
                    required
                    maxLength={30}
                    value={roomForm.code}
                    onChange={(event) => updateForm("code", event.target.value)}
                    placeholder="Ví dụ: A.201"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Tên phòng
                  <Input
                    required
                    maxLength={100}
                    value={roomForm.name}
                    onChange={(event) => updateForm("name", event.target.value)}
                    placeholder="Ví dụ: Phòng học A.201"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Địa điểm
                  <select
                    required
                    value={roomForm.locationId}
                    onChange={(event) => {
                      updateForm("locationId", event.target.value);
                      updateForm("floorId", "");
                      setFloors([]);
                      setFloorsError(null);
                      setIsFloorsLoading(Boolean(event.target.value));
                    }}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <option value="">Chọn địa điểm</option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name} ({location.code})
                        {location.status === "INACTIVE"
                          ? " · Ngừng hoạt động"
                          : ""}
                      </option>
                    ))}
                  </select>
                  {locationsError && (
                    <span className="block text-xs text-destructive">
                      {locationsError}{" "}
                      <button
                        type="button"
                        className="underline"
                        onClick={() => void loadLocations()}
                      >
                        Tải lại
                      </button>
                    </span>
                  )}
                  {!locationsError && locations.length === 0 && (
                    <span className="block text-xs text-muted-foreground">
                      Chưa có địa điểm để chọn.
                    </span>
                  )}
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Tầng
                  <select
                    value={roomForm.floorId}
                    disabled={!roomForm.locationId || isFloorsLoading}
                    onChange={(event) => updateForm("floorId", event.target.value)}
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {isFloorsLoading
                        ? "Đang tải tầng..."
                        : "Không chọn tầng"}
                    </option>
                    {floors.map((floor) => (
                      <option key={floor.id} value={floor.id}>
                        Tầng {floor.floorNumber}
                      </option>
                    ))}
                  </select>
                  {floorsError && (
                    <span className="block text-xs text-destructive">
                      {floorsError}
                    </span>
                  )}
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Loại phòng
                  <select
                    value={roomForm.type}
                    onChange={(event) =>
                      updateForm("type", event.target.value as FacilityType)
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {Object.values(FACILITY_TYPE).map((type) => (
                      <option key={type} value={type}>
                        {typeLabels[type]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Sức chứa
                  <Input
                    type="number"
                    min="1"
                    step="1"
                    value={roomForm.capacity}
                    onChange={(event) =>
                      updateForm("capacity", event.target.value)
                    }
                    placeholder="Để trống nếu chưa xác định"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Hình thức đặt
                  <select
                    value={roomForm.bookingType}
                    onChange={(event) =>
                      updateForm(
                        "bookingType",
                        event.target.value as FacilityBookingType,
                      )
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {Object.values(FACILITY_BOOKING_TYPE).map((bookingType) => (
                      <option key={bookingType} value={bookingType}>
                        {bookingTypeLabels[bookingType]}
                      </option>
                    ))}
                  </select>
                </label>
                {formMode === "edit" && (
                  <label className="space-y-2 text-sm font-medium">
                    Trạng thái
                    <select
                      value={roomForm.status}
                      onChange={(event) =>
                        updateForm(
                          "status",
                          event.target.value as FacilityStatus,
                        )
                      }
                      className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {Object.values(FACILITY_STATUS).map((status) => (
                        <option key={status} value={status}>
                          {statusLabels[status]}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <label className="block space-y-2 text-sm font-medium">
                Mô tả
                <Textarea
                  value={roomForm.description}
                  onChange={(event) =>
                    updateForm("description", event.target.value)
                  }
                  placeholder="Thông tin bổ sung về phòng..."
                  rows={3}
                />
              </label>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                >
                  {formError}
                </p>
              )}
              {formMode === "edit" &&
                editingRoom?.status === FACILITY_STATUS.ACTIVE &&
                roomForm.status !== FACILITY_STATUS.ACTIVE && (
                  <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                    Khi lưu, các booking tương lai của phòng có thể bị hủy và
                    người đặt sẽ nhận thông báo.
                  </p>
                )}

              <DialogFooter className="sm:-mx-4 sm:-mb-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSaving}
                  onClick={() => setFormMode(null)}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={
                    isSaving ||
                    !locations.length ||
                    isFloorsLoading
                  }
                >
                  {isSaving && <LoaderCircle className="size-4 animate-spin" />}
                  {isSaving
                    ? "Đang lưu..."
                    : formMode === "create"
                      ? "Thêm phòng"
                      : "Lưu thay đổi"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        )}
      </Dialog>

      <Dialog
        open={selectedRoom !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedRoom(null);
          }
        }}
      >
        {selectedRoom && (
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <DoorOpen className="size-5" />
                </span>
                <span>{selectedRoom.name}</span>
              </DialogTitle>
              <DialogDescription>
                Mã phòng: {selectedRoom.code}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-xs text-muted-foreground">Loại phòng</p>
                <p className="mt-1 font-medium">
                  {typeLabels[selectedRoom.type]}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-xs text-muted-foreground">Trạng thái</p>
                <Badge
                  variant="outline"
                  className={`mt-2 ${statusBadgeClasses[selectedRoom.status]}`}
                >
                  {statusLabels[selectedRoom.status]}
                </Badge>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-xs text-muted-foreground">Địa điểm / tầng</p>
                <p className="mt-1 flex items-center gap-2 font-medium">
                  <MapPin className="size-4 text-primary" />
                  {selectedRoom.location?.name ?? "Chưa cập nhật"}
                  {selectedRoom.floor
                    ? ` · Tầng ${selectedRoom.floor.floorNumber}`
                    : ""}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4">
                <p className="text-xs text-muted-foreground">Sức chứa</p>
                <p className="mt-1 flex items-center gap-2 font-medium">
                  <Users className="size-4 text-primary" />
                  {selectedRoom.capacity === null
                    ? "Chưa cập nhật"
                    : `${selectedRoom.capacity} người`}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4 sm:col-span-2">
                <p className="text-xs text-muted-foreground">Hình thức đặt</p>
                <p className="mt-1 font-medium">
                  {bookingTypeLabels[selectedRoom.bookingType]}
                </p>
              </div>
              <div className="rounded-xl bg-muted/40 p-4 sm:col-span-2">
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Wrench className="size-4" />
                  Thiết bị
                </p>
                {selectedRoom.equipments.length ? (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {selectedRoom.equipments.map((equipment) => (
                      <li key={equipment.id}>
                        <Badge variant="secondary">
                          {equipment.name} ×{equipment.quantity}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm font-medium">
                    Chưa có thiết bị được ghi nhận
                  </p>
                )}
              </div>
              <div className="rounded-xl bg-muted/40 p-4 sm:col-span-2">
                <p className="text-xs text-muted-foreground">Mô tả</p>
                <p className="mt-1 whitespace-pre-wrap font-medium">
                  {selectedRoom.description || "Chưa có mô tả."}
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedRoom(null)}
              >
                Đóng
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const room = selectedRoom;
                  setSelectedRoom(null);
                  void handleOpenEdit(room);
                }}
              >
                <Pencil className="size-4" />
                Sửa thông tin
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      <Dialog
        open={roomToDeactivate !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setRoomToDeactivate(null);
          }
        }}
      >
        {roomToDeactivate && (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ngừng sử dụng phòng?</DialogTitle>
              <DialogDescription>
                Phòng {roomToDeactivate.code} sẽ chuyển sang trạng thái ngừng
                hoạt động. Các booking tương lai có thể bị hủy và người đặt
                được thông báo.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setRoomToDeactivate(null)}
              >
                Giữ phòng
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeleting}
                onClick={() => void handleDeactivateRoom()}
              >
                {isDeleting && <LoaderCircle className="size-4 animate-spin" />}
                {isDeleting ? "Đang xử lý..." : "Ngừng sử dụng"}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </SidebarInset>
  );
}
