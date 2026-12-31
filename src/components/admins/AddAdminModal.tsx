"use client";

import React, { useState, useRef, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useCreateAdmin } from "@/services/hooks/useAdmins";
import { AdminRole, CreateAdminResult } from "@/services/api/admins";
import { uploadApi } from "@/services/api/upload";
import {
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MailCheck,
  AlertTriangle,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { toast } from "react-hot-toast";

const createAdminSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required"),
  lastName: z.string().trim().min(1, "Last name is required"),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Please enter a valid email address"),
  role: z.enum(["SUPER_ADMIN", "SUBEB_ADMIN"]),
  profilePicture: z.string().optional(),
});

type CreateAdminFormValues = z.infer<typeof createAdminSchema>;

interface AddAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserRole?: string;
}

export default function AddAdminModal({
  isOpen,
  onClose,
  currentUserRole,
}: AddAdminModalProps) {
  const isSuperAdmin = currentUserRole?.toUpperCase() === "SUPER_ADMIN";
  const createAdminMutation = useCreateAdmin();

  const [createdResult, setCreatedResult] = useState<CreateAdminResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<CreateAdminFormValues>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      role: "SUBEB_ADMIN",
      profilePicture: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setCopiedPassword(false);
      setCreatedResult(null);
      form.reset({
        firstName: "",
        lastName: "",
        email: "",
        role: "SUBEB_ADMIN",
        profilePicture: "",
      });
    }
  }, [isOpen, form]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Image must be less than 5MB.");
      return;
    }

    try {
      setErrorMessage(null);
      setIsUploadingImage(true);
      const data = await uploadApi.uploadImage(file);
      form.setValue("profilePicture", data.url);
    } catch {
      setErrorMessage("Failed to upload profile image. Please try again.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleCopyPassword = async () => {
    if (!createdResult?.tempPassword) return;
    try {
      await navigator.clipboard.writeText(createdResult.tempPassword);
      setCopiedPassword(true);
      toast.success("Temporary password copied to clipboard");
      setTimeout(() => setCopiedPassword(false), 2000);
    } catch {
      toast.error("Failed to copy password");
    }
  };

  const onSubmit = (values: CreateAdminFormValues) => {
    setErrorMessage(null);
    const assignedRole: AdminRole = isSuperAdmin ? values.role : "SUBEB_ADMIN";

    createAdminMutation.mutate(
      {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim().toLowerCase(),
        role: assignedRole,
        profilePicture: values.profilePicture || undefined,
      },
      {
        onSuccess: (response) => {
          if (response.data) {
            setCreatedResult(response.data);
          }
          toast.success(response.message || "Administrator created successfully");
        },
        onError: (error: unknown) => {
          const message =
            (
              error as {
                response?: { data?: { message?: string | string[] } };
                message?: string;
              }
            )?.response?.data?.message ||
            (error as { message?: string })?.message ||
            "Failed to create administrator. Please try again.";
          setErrorMessage(Array.isArray(message) ? message.join(", ") : message);
        },
      }
    );
  };

  const handleClose = () => {
    setCreatedResult(null);
    setErrorMessage(null);
    setCopiedPassword(false);
    onClose();
  };

  const formatRoleLabel = (role: string) =>
    role === "SUPER_ADMIN" ? "Super Admin" : "SUBEB Admin";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {createdResult ? (
          <div className="space-y-5">
            <DialogHeader>
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                </div>
                <DialogTitle className="text-xl font-bold text-gray-900">
                  Credentials Ready
                </DialogTitle>
                <DialogDescription className="text-sm text-gray-500">
                  The new administrator account has been created successfully.
                </DialogDescription>
              </div>
            </DialogHeader>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Name</span>
                <span className="font-semibold text-gray-900">
                  {createdResult.user.firstName} {createdResult.user.lastName}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Email</span>
                <span className="font-medium text-gray-900">
                  {createdResult.user.email}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Role</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    createdResult.user.role === "SUPER_ADMIN"
                      ? "bg-purple-100 text-purple-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {formatRoleLabel(createdResult.user.role)}
                </span>
              </div>
              <div className="pt-2 border-t border-gray-200">
                <span className="block text-xs font-medium text-gray-500 mb-1.5">
                  Temporary Password
                </span>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 rounded-lg bg-white border border-gray-200 text-sm font-mono font-semibold text-gray-900 select-all">
                    {createdResult.tempPassword}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyPassword}
                    className="h-9 px-3 gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedPassword ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {createdResult.emailSent ? (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                <MailCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Welcome email sent to <strong>{createdResult.user.email}</strong> with
                  their login instructions and temporary password.
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Email could not be delivered — copy and share these credentials securely.
                </span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button
                type="button"
                onClick={handleClose}
                className="bg-brand-primary text-white hover:bg-brand-primary/90 px-6 cursor-pointer"
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-primary" />
                <span>Add Administrator</span>
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500">
                {isSuperAdmin
                  ? "Create a new Super Admin or SUBEB Admin account for this state."
                  : "Create a new SUBEB Admin account for this state."}
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-2">
                <div className="flex justify-center mb-2">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full border-2 border-brand-primary/20 bg-brand-primary/5 flex items-center justify-center overflow-hidden">
                      {form.watch("profilePicture") ? (
                        <img
                          src={form.watch("profilePicture")}
                          alt="Admin profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Camera className="w-7 h-7 text-brand-primary/40" />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingImage}
                      className="absolute bottom-0 right-0 bg-brand-primary text-white p-1.5 rounded-full shadow-md hover:bg-brand-primary/90 disabled:opacity-50 cursor-pointer"
                      aria-label="Upload profile picture"
                    >
                      {isUploadingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/png, image/jpeg"
                      className="hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          First Name <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter first name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Last Name <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter last name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Email Address <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="admin@asubeb.gov.ng"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {isSuperAdmin ? (
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Admin Role <span className="text-red-500">*</span>
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="SUBEB_ADMIN">SUBEB Admin</SelectItem>
                            <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ) : (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-900">
                      Admin Role
                    </label>
                    <div className="flex items-center justify-between px-3 py-2 rounded-md border border-gray-200 bg-gray-50 text-sm text-gray-700">
                      <span className="font-medium">SUBEB Admin</span>
                      <span className="text-xs text-gray-500">Locked</span>
                    </div>
                    <p className="text-xs text-gray-500">
                      As a SUBEB Admin, you can create other SUBEB Admin accounts. Only a
                      Super Admin can create Super Admin accounts.
                    </p>
                  </div>
                )}

                {errorMessage && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleClose}
                    disabled={createAdminMutation.isPending}
                    className="cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createAdminMutation.isPending || isUploadingImage}
                    className="bg-brand-primary text-white hover:bg-brand-primary/90 px-6 cursor-pointer"
                  >
                    {createAdminMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Admin"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
