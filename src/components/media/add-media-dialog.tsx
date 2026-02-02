"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import { MediaItem } from "@/lib/types";
import { suggestFileName } from "@/ai/flows/suggest-file-name";
import { generateTags } from "@/ai/flows/generate-tags";
import { Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  name: z.string().min(1, "Name is required."),
  url: z.string().url("Must be a valid URL."),
  description: z.string().min(1, "Description is required."),
  category: z.enum(["Image", "Video"]),
  tags: z.array(z.string()).min(1, "At least one tag is required."),
  imageHint: z.string().optional(),
});

type AddMediaFormValues = z.infer<typeof formSchema>;

interface AddMediaDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddItem: (item: Omit<MediaItem, 'id' | 'createdAt'>) => void;
}

export function AddMediaDialog({
  isOpen,
  onOpenChange,
  onAddItem,
}: AddMediaDialogProps) {
  const { toast } = useToast();
  const [isSuggestingName, setIsSuggestingName] = React.useState(false);
  const [isGeneratingTags, setIsGeneratingTags] = React.useState(false);

  const form = useForm<AddMediaFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      url: "",
      description: "",
      category: "Image",
      tags: [],
    },
  });

  const handleSuggestName = async () => {
    const description = form.getValues("description");
    if (!description) {
      form.setError("description", { message: "Please enter a description first." });
      return;
    }
    setIsSuggestingName(true);
    try {
      const result = await suggestFileName({
        mediaDataUri: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", // Placeholder, as we can't upload
        namingConvention: `YYYY-MM-DD_${description.split(" ").slice(0, 3).join("_")}`
      });
      if (result.suggestedName) {
        form.setValue("name", result.suggestedName, { shouldValidate: true });
      }
    } catch (error) {
      console.error("Failed to suggest name:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not suggest a name.' });
    } finally {
      setIsSuggestingName(false);
    }
  };

  const handleGenerateTags = async () => {
    const description = form.getValues("description");
    if (!description) {
      form.setError("description", { message: "Please enter a description first." });
      return;
    }
    setIsGeneratingTags(true);
    try {
      const result = await generateTags({ description });
      if (result.tags && result.tags.length > 0) {
        form.setValue("tags", result.tags, { shouldValidate: true });
      }
    } catch (error) {
      console.error("Failed to generate tags:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not generate tags.' });
    } finally {
      setIsGeneratingTags(false);
    }
  };

  function onSubmit(values: AddMediaFormValues) {
    onAddItem({
      ...values,
      imageHint: values.description.split(' ').slice(0,2).join(' ')
    });
    form.reset();
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Add New Media</DialogTitle>
          <DialogDescription>
            Fill in the details for your new media file. Use AI to help with naming and tagging.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://picsum.photos/seed/..." {...field} />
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
                    <Textarea placeholder="A beautiful sunset over the mountains..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <div className="flex gap-2">
                        <FormControl>
                          <Input placeholder="File name..." {...field} />
                        </FormControl>
                        <Button type="button" variant="outline" size="icon" onClick={handleSuggestName} disabled={isSuggestingName}>
                          {isSuggestingName ? <Loader2 className="animate-spin" /> : <Sparkles />}
                          <span className="sr-only">Suggest Name</span>
                        </Button>
                    </div>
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
            </div>
            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags</FormLabel>
                   <div className="flex gap-2">
                      <FormControl>
                          <Input 
                              placeholder="Add tags separated by commas" 
                              onKeyDown={(e) => {
                                  if (e.key === ',') {
                                      e.preventDefault();
                                      const input = e.target as HTMLInputElement;
                                      const newTags = input.value.split(',').map(t => t.trim()).filter(Boolean);
                                      form.setValue('tags', [...new Set([...field.value, ...newTags])]);
                                      input.value = '';
                                  }
                              }}
                          />
                      </FormControl>
                      <Button type="button" variant="outline" size="icon" onClick={handleGenerateTags} disabled={isGeneratingTags}>
                          {isGeneratingTags ? <Loader2 className="animate-spin" /> : <Sparkles />}
                          <span className="sr-only">Generate Tags</span>
                      </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {field.value.map((tag) => (
                      <span key={tag} className="flex items-center gap-1 text-sm bg-secondary text-secondary-foreground rounded-full px-2 py-0.5">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Add Media</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
