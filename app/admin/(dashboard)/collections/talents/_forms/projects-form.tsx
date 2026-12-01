"use client";

import { Project } from "@/app/lib/definitions";
import { Button, Dialog, Field, Form } from "@base-ui/react";
import { XIcon, PencilIcon } from "lucide-react";
import { FormEventHandler, useId, useState } from "react";
import {deleteProject,insertProject,updateProject,} from "../_actions/projects-action";
import Link from "next/link";
import { cn } from "@/app/lib/utils";
import {FieldErrors,SubmitHandler,UseFormRegister,useForm,} from "react-hook-form";
import { toast } from "sonner";

type FormValues = {
    name: string;
    description: string;
    url?: string | null;
};

export default function ProjectsForm({
    projects,
    talentId,
}: {
    projects: Project[];
    talentId: string;
}) {
    const {
        handleSubmit,
        register,
        reset,
        setError,
        formState: { errors, isSubmitting, isValid },
    } = useForm<FormValues>();

    const [editingId, setEditingId] = useState<string | null>(null);
    const editFormId = useId();

    const {
        handleSubmit: handleEditSubmit,
        register: editRegister,
        reset: editReset,
        setError: editSetError,
        formState: {
            errors: editErrors,
            isSubmitting: isEditSubmitting,
        },
    } = useForm<FormValues>();

    const editingProject =
        projects.find((project) => project.id === editingId) ?? null;

    function startEditing(item: Project) {
        setEditingId(item.id);

        editReset({
            name: item.name,
            description: item.description,
            url: item.projectUrl || "",
        });
    }

    function onCancelEdit() {
        editReset();
        setEditingId(null);
    }

    const onSaveEdit: SubmitHandler<FormValues> = async (data) => {
        if (!editingProject) return;

        const result = await updateProject(
            editingProject.id,
            talentId,
            data
        );

        if (!result.success) {
            editSetError("root", { message: result.message });

            if (result.errors) {
                for (const key in result.errors) {
                    const errKey = key as keyof FormValues;

                    editSetError(errKey, {
                        message: result.errors[errKey]?.toString(),
                    });
                }
            }

            toast.error(result.message || "Failed to update project");
            return;
        }

        toast.success("Project updated successfully");
        editReset(data);
        setEditingId(null);
    };

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        const result = await insertProject(talentId, data);

        // Handle server validation errors
        if (result.success === false) {
            setError("root", { message: result.message });

            if (result.errors) {
                for (const key in result.errors) {
                    const errKey = key as keyof FormValues;

                    setError(errKey, {
                        message: result.errors[errKey]?.toString(),
                    });
                }
            }
        }

        if (result.success) {
            reset();
        }
    };

    return (
        <div>
            <h2 className="mb-2 font-semibold">Projects</h2>

            <div className="w-full border border-gray-200 p-6 bg-white rounded-lg">
                <div className="grid grid-cols-3 gap-7">

                    {/* Add Project Form */}
                    <Form
                        onSubmit={handleSubmit(onSubmit)}
                        className="flex flex-col gap-2 border border-gray-200 p-3 rounded-lg"
                    >
                        <Field.Root
                            name="name"
                            className="flex flex-col items-start gap-2 w-full"
                        >
                            <Field.Control
                                {...register("name", {
                                    required: true,
                                    minLength: 2,
                                    maxLength: 50,
                                })}
                                placeholder="Project name"
                                className="border text-sm w-full rounded-lg h-8 outline-0 focus:border-gray-600 active:border-gray-600 border-gray-300 px-2 placeholder:text-sm font-normal"
                            />

                            <p className="text-xs text-red-700">
                                {errors.name?.message}
                            </p>
                        </Field.Root>

                        <Field.Root
                            name="description"
                            className="flex flex-col items-start gap-2 w-full"
                        >
                            <textarea
                                {...register("description", {
                                    required: true,
                                    minLength: 2,
                                    maxLength: 2000,
                                })}
                                rows={5}
                                placeholder="Description"
                                className="border p-2 h-full text-sm w-full rounded-lg outline-0 focus:border-gray-600 active:border-gray-600 border-gray-300 px-2 placeholder:text-sm font-normal"
                            />

                            <p className="text-xs text-red-700">
                                {errors.description?.message}
                            </p>
                        </Field.Root>

                        <Field.Root
                            name="url"
                            className="flex flex-col items-start gap-2 w-full"
                        >
                            <Field.Control
                                {...register("url")}
                                placeholder="Project URL"
                                className="border text-sm w-full rounded-lg h-8 outline-0 focus:border-gray-600 active:border-gray-600 border-gray-300 px-2 placeholder:text-sm font-normal"
                            />

                            <p className="text-xs text-red-700">
                                {errors.url?.message}
                            </p>
                        </Field.Root>

                        <div className="flex justify-end items-center gap-4">
                            <div className="text-red-700/75 text-xs flex items-center gap-1">
                                {errors.root?.message}
                            </div>

                            <Button
                                disabled={!isValid || isSubmitting}
                                focusableWhenDisabled
                                type="submit"
                                className={cn(
                                    "bg-green-600 hover:bg-green-700 data-disabled:bg-green-600/50",
                                    "text-white rounded-lg justify-center text-sm px-3 h-8 flex gap-1 cursor-pointer transition items-center data-disabled:cursor-default"
                                )}
                            >
                                {isSubmitting && (
                                    <span className="w-4 h-4 border-3 border-white/75 rounded-full inline-block animate-spin border-b-white/25" />
                                )}

                                <span>Add</span>
                            </Button>
                        </div>
                    </Form>

                    {/* Projects List and External Edit Buttons */}
                    <div className="col-span-2 flex flex-col gap-3 min-w-0">

                        {/* Scrollable Projects List */}
                        <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-55 pr-5">

                            {!projects.length && (
                                <div className="w-full text-sm text-gray-400 h-full flex items-center justify-center">
                                    No Projects
                                </div>
                            )}

                            {projects?.toReversed().map((item) => (
                                <ProjectCard
                                    key={item.id}
                                    item={item}
                                    isEditing={editingProject?.id === item.id}
                                    editFormId={editFormId}
                                    onEdit={() => startEditing(item)}
                                    onSave={handleEditSubmit(onSaveEdit)}
                                    register={editRegister}
                                    errors={editErrors}
                                />
                            ))}
                        </div>

                        {/* External Save and Cancel Buttons */}
                        {editingProject && (
                            <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-200">

                                <div className="text-red-700/75 text-xs">
                                    {editErrors.root?.message}
                                </div>

                                <div className="flex items-center gap-2 ml-auto">

                                    <Button
                                        type="button"
                                        onClick={onCancelEdit}
                                        disabled={isEditSubmitting}
                                        focusableWhenDisabled
                                        className="border border-gray-300 text-gray-700 hover:bg-gray-50 data-disabled:opacity-50 rounded-lg text-sm px-3 h-8 cursor-pointer data-disabled:cursor-default transition"
                                    >
                                        Cancel
                                    </Button>

                                    <Button
                                        type="submit"
                                        form={editFormId}
                                        disabled={isEditSubmitting}
                                        focusableWhenDisabled
                                        className={cn(
                                            "bg-green-600 hover:bg-green-700 data-disabled:bg-green-600/50",
                                            "text-white rounded-lg justify-center text-sm px-3 h-8 flex gap-2 cursor-pointer transition items-center data-disabled:cursor-default"
                                        )}
                                    >
                                        {isEditSubmitting && (
                                            <span className="w-4 h-4 border-2 border-white/75 rounded-full inline-block animate-spin border-b-transparent" />
                                        )}

                                        <span>Save</span>
                                    </Button>

                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}

// Project Card Props
type ProjectCardProps = {
    item: Project;
    isEditing: boolean;
    editFormId: string;
    onEdit: () => void;
    onSave: FormEventHandler<HTMLFormElement>;
    register: UseFormRegister<FormValues>;
    errors: FieldErrors<FormValues>;
};

// Individual Project Card
function ProjectCard({
    item,
    isEditing,
    editFormId,
    onEdit,
    onSave,
    register,
    errors,
}: ProjectCardProps) {
    return (
        <blockquote className="border border-gray-200 rounded-lg p-3 relative space-y-2">

            {!isEditing && (
                <>
                    <div className="absolute right-2 top-2 flex items-center gap-3">

                        <button
                            type="button"
                            onClick={onEdit}
                            className="text-gray-500 hover:text-blue-600 cursor-pointer"
                            title="Edit project"
                            aria-label={`Edit ${item.name}`}
                        >
                            <PencilIcon className="size-4" />
                        </button>

                        <DeleteFormDialog item={item} />

                    </div>

                    <p className="capitalize font-semibold text-base pr-16">
                        {item.name}
                    </p>

                    <p className="text-sm text-gray-500">
                        {item.description}
                    </p>

                    {item.projectUrl && (
                        <Link
                            href={item.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-500"
                        >
                            {item.projectUrl}
                        </Link>
                    )}
                </>
            )}

            {isEditing && (
                <form
                    id={editFormId}
                    onSubmit={onSave}
                    className="flex flex-col gap-3"
                >

                    {/* Keep the existing URL without making it editable */}
                    <input
                        type="hidden"
                        {...register("url")}
                    />

                    {/* Project Details Card */}
                    <div className="flex flex-col gap-4">

                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-medium text-gray-500">
                                    Project name
                            </label>

                            <input
                                {...register("name", {
                                    required: "Project name is required",
                                    minLength: {
                                        value: 2,
                                        message: "Project name must be at least 2 characters",
                                    },
                                    maxLength: {
                                        value: 50,
                                        message: "Project name cannot exceed 50 characters",
                                    },
                                })}
                                placeholder="Project name"
                                className="border border-gray-300 rounded-lg p-2 text-sm w-full outline-0 focus:border-gray-600"
                            />

                            {errors.name && (
                                <p className="text-xs text-red-700">
                                    {errors.name.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-medium text-gray-500">
                            Description
                            </label>

                            <textarea
                                {...register("description", {
                                    required: "Description is required",
                                    minLength: {
                                        value: 2,
                                        message: "Description must be at least 2 characters",
                                    },
                                    maxLength: {
                                        value: 2000,
                                        message: "Description cannot exceed 2000 characters",
                                    },
                                })}
                                rows={4}
                                placeholder="Description"
                                className="border border-gray-300 rounded-lg p-2 text-sm w-full outline-0 focus:border-gray-600 resize-y"
                            />

                            {errors.description && (
                                <p className="text-xs text-red-700">
                                    {errors.description.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-medium text-gray-500">
                            Project URL
                            </label>

                            <div className="border border-gray-300 rounded-lg p-3 text-sm w-full">
                                {item.projectUrl ? (
                                    <Link
                                        href={item.projectUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-gray-700 underline"
                                    >
                                        {item.projectUrl} ↗
                                    </Link>
                                ) : (
                                    <span className="text-gray-400">
                                        No project URL
                                    </span>
                                )}
                            </div>
                        </div>

                        {errors.url && (
                            <p className="text-xs text-red-700">
                                {errors.url.message}
                            </p>
                        )}

                    </div>
                </form>
            )}

        </blockquote>
    );
}

// Delete Project Dialog
function DeleteFormDialog({
    item,
}: {
    item: { id: string; name: string; talentId: string };
}) {
    const [isPending, setIsPending] = useState(false);

    async function onDelete() {
        setIsPending(true);

        const result = await deleteProject(item.id, item.talentId);

        if (result.success === true) {
            toast.success("project deleted");
        } else {
            toast.error(result.message || "failed to delete project");
        }

        setIsPending(false);
    }

    return (
        <Dialog.Root>
            <Dialog.Trigger>
                <XIcon className="size-4 hover:text-red-500" />
            </Dialog.Trigger>

            <Dialog.Portal className="text-black">
                <Dialog.Backdrop className="fixed inset-0 min-h-dvh backdrop-blur-[2px]" />

                <Dialog.Viewport>
                    <Dialog.Popup className="fixed top-1/2 left-1/2 -mt-8 flex flex-col gap-4 w-96 max-w-[calc(100vw-3rem)] -translate-x-1/2 -translate-y-1/2 shadow bg-white border border-gray-300 p-4 rounded-xl transition-[scale,opacity] duration-100 ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.9] data-starting-style:opacity-0">

                        <div className="flex justify-between items-center">
                            <Dialog.Title className="font-semibold">
                                Delete {item.name}
                            </Dialog.Title>

                            <Dialog.Close className="text-black">
                                <XIcon />
                            </Dialog.Close>
                        </div>

                        <Dialog.Description className="text-sm text-gray-500">
                            This action cannot be undone
                        </Dialog.Description>

                        <div className="flex w-full flex-col gap-4">
                            <Button
                                onClick={() => onDelete()}
                                disabled={isPending}
                                focusableWhenDisabled
                                type="submit"
                                className={cn(
                                    "bg-red-500 hover:bg-red-600 data-disabled:bg-red-500/50",
                                    "text-white rounded-lg ml-auto justify-center text-sm px-3 h-8 flex gap-1 cursor-pointer transition items-center data-disabled:cursor-default"
                                )}
                            >
                                {isPending && (
                                    <span className="w-4 h-4 border-3 border-white/75 rounded-full inline-block animate-spin border-b-white/25" />
                                )}

                                <span>Delete</span>
                            </Button>
                        </div>

                    </Dialog.Popup>
                </Dialog.Viewport>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
