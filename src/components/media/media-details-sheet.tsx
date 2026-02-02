"use client";

import * as React from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { MediaItem } from "@/lib/types";
import { format } from 'date-fns';
import { Trash2 } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(1, "Name is required."),
  description: z.string().min(1, "Description is required."),
  category: z.enum(["Image", "Video"]),
  tags: z.array(z.string()).min(1, "At least one tag is required."),
  imageHint: z.string().optional(),
});

type EditMediaFormValues = z.infer<typeof formSchema>;

interface MediaDetailsSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  item: MediaItem | null;
  onUpdateItem: (item: MediaItem) => void;
  onDeleteItem: (itemId: string) => void;
}

export function MediaDetailsSheet({
  isOpen,
  onOpenChange,
  item,
  onUpdateItem,
  onDeleteItem,
}: MediaDetailsSheetProps) {

  const form = useForm<EditMediaFormValues>({
    resolver: zodResolver(formSchema),
  });

  React.useEffect(() => {
    if (item) {
      form.reset({
        name: item.name,
        description: item.description,
        category: item.category,
        tags: item.tags,
        imageHint: item.imageHint,
      });
    }
  }, [item, form]);

  function onSubmit(values: EditMediaFormValues) {
    if (!item) return;
    onUpdateItem({ ...item, ...values });
    onOpenChange(false);
  }

  if (!item) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg w-full">
        <SheetHeader>
          <SheetTitle>Media Details</SheetTitle>
          <SheetDescription>View and edit the metadata for this file.</SheetDescription>
        </SheetHeader>
        <div className="mt-4 space-y-6">
          <div className="aspect-video w-full relative overflow-hidden rounded-md">
            <Image src={item.url} alt={item.name} fill className="object-cover" data-ai-hint={item.imageHint} />
          </div>
          
          <div className="text-sm text-muted-foreground">
            Added on {format(new Date(item.createdAt), "MMMM d, yyyy")}
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Image">Image</SelectItem>
                        <SelectItem value="Video">Video</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Add tags separated by commas"
                        defaultValue={field.value.join(', ')}
                        onBlur={(e) => {
                          const newTags = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                          form.setValue('tags', [...new Set(newTags)]);
                        }}
                      />
                    </FormControl>
                    <div className="flex flex-wrap gap-2 pt-2">
                      {field.value.map((tag, index) => (
                        <Badge key={`${tag}-${index}`} variant="secondary">{tag}</Badge>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <SheetFooter className="pt-4">
                  <AlertDialog>
                      <AlertDialogTrigger asChild>
                          <Button variant="destructive" type="button">
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete the media file and its metadata.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => onDeleteItem(item.id)}>Continue</AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                  </AlertDialog>
                  <Button type="submit">Save Changes</Button>
              </SheetFooter>
            </form>
          </Form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
