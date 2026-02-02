"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Camera, Plus, Search, Trash2 } from "lucide-react";
import { initialMediaItems } from "@/lib/data";
import { MediaItem as MediaItemType } from "@/lib/types";
import { MediaGrid } from "@/components/media/media-grid";
import { AddMediaDialog } from "@/components/media/add-media-dialog";
import { MediaDetailsSheet } from "@/components/media/media-details-sheet";
import { Logo } from "@/components/logo";

const allTags = [...new Set(initialMediaItems.flatMap(item => item.tags))];

export default function Home() {
  const [mediaItems, setMediaItems] = React.useState<MediaItemType[]>(initialMediaItems);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState("date-desc");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [selectedTags, setSelectedTags] = React.useState<string[]>([]);
  const [isAddDialogOpen, setAddDialogOpen] = React.useState(false);
  const [isDetailsSheetOpen, setDetailsSheetOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<MediaItemType | null>(null);

  const handleTagChange = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleAddItem = (newItem: Omit<MediaItemType, 'id' | 'createdAt'>) => {
    const fullItem = {
      ...newItem,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    }
    setMediaItems(prev => [fullItem, ...prev]);
  };

  const handleUpdateItem = (updatedItem: MediaItemType) => {
    setMediaItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
    setSelectedItem(updatedItem);
  };

  const handleDeleteItem = (itemId: string) => {
    setMediaItems(prev => prev.filter(item => item.id !== itemId));
    setDetailsSheetOpen(false);
    setSelectedItem(null);
  };
  
  const handleCardClick = (item: MediaItemType) => {
    setSelectedItem(item);
    setDetailsSheetOpen(true);
  }

  const filteredAndSortedItems = React.useMemo(() => {
    let items = [...mediaItems];

    if (searchQuery) {
      const lowercasedQuery = searchQuery.toLowerCase();
      items = items.filter(item =>
        item.name.toLowerCase().includes(lowercasedQuery) ||
        item.description.toLowerCase().includes(lowercasedQuery) ||
        item.tags.some(tag => tag.toLowerCase().includes(lowercasedQuery))
      );
    }

    if (categoryFilter !== "all") {
      items = items.filter(item => item.category.toLowerCase() === categoryFilter);
    }

    if (selectedTags.length > 0) {
      items = items.filter(item => selectedTags.every(tag => item.tags.includes(tag)));
    }

    return items.sort((a, b) => {
      switch (sortOrder) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "date-asc":
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case "date-desc":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [mediaItems, searchQuery, sortOrder, categoryFilter, selectedTags]);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2">
                <Logo />
                <h1 className="text-xl font-semibold font-headline">Media Maestro</h1>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-0">
            <SidebarGroup>
                <SidebarGroupLabel>Sort</SidebarGroupLabel>
                 <Select value={sortOrder} onValueChange={setSortOrder}>
                    <SelectTrigger className="w-full">
                        <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="date-desc">Date (Newest)</SelectItem>
                        <SelectItem value="date-asc">Date (Oldest)</SelectItem>
                        <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                        <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                    </SelectContent>
                </Select>
            </SidebarGroup>
            <Separator />
            <SidebarGroup>
                <SidebarGroupLabel>Category</SidebarGroupLabel>
                 <RadioGroup value={categoryFilter} onValueChange={setCategoryFilter}>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="all" id="r-all" />
                        <Label htmlFor="r-all">All</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="image" id="r-image" />
                        <Label htmlFor="r-image">Images</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="video" id="r-video" />
                        <Label htmlFor="r-video">Videos</Label>
                    </div>
                </RadioGroup>
            </SidebarGroup>
            <Separator />
            <SidebarGroup>
                <SidebarGroupLabel className="flex justify-between items-center">
                    Tags
                    {selectedTags.length > 0 && (
                        <Button variant="ghost" size="sm" className="h-auto px-1 py-0" onClick={() => setSelectedTags([])}>
                            Clear
                        </Button>
                    )}
                </SidebarGroupLabel>
                 <div className="space-y-2">
                    {allTags.map(tag => (
                        <div key={tag} className="flex items-center space-x-2">
                            <Checkbox id={`tag-${tag}`} checked={selectedTags.includes(tag)} onCheckedChange={() => handleTagChange(tag)} />
                            <Label htmlFor={`tag-${tag}`} className="font-normal capitalize">{tag}</Label>
                        </div>
                    ))}
                </div>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset>
            <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 lg:h-[60px] lg:px-6">
                <SidebarTrigger className="md:hidden" />
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search by name, description, or tag..."
                        className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Button onClick={() => setAddDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Media
                </Button>
            </header>

            <main className="flex-1 p-4 md:p-6">
                <MediaGrid items={filteredAndSortedItems} onCardClick={handleCardClick} />
            </main>
        </SidebarInset>
      </div>
      <AddMediaDialog
        isOpen={isAddDialogOpen}
        onOpenChange={setAddDialogOpen}
        onAddItem={handleAddItem}
      />
      <MediaDetailsSheet
        isOpen={isDetailsSheetOpen}
        onOpenChange={setDetailsSheetOpen}
        item={selectedItem}
        onUpdateItem={handleUpdateItem}
        onDeleteItem={handleDeleteItem}
      />
    </SidebarProvider>
  );
}
