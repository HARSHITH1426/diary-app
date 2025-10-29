
"use client";

import React, { useEffect, useTransition } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  BrainCircuit, Loader2, Save, Trash2, Image as ImageIcon, X,
  Smile, Frown, Meh, Sparkles, Cloudy, Sun, Zap, Snowflake, CloudRain,
  Wand2
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

import { useDiaryStore, useSyncDiaryStore } from '@/hooks/use-diary-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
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
} from '@/components/ui/alert-dialog';
import { getWritingPromptAction, generateImageAction } from '@/app/actions';
import { cn } from '@/lib/utils';
import { DiaryEntry } from '@/lib/types';

const moodOptions = {
  happy: { icon: Smile, label: 'Happy' },
  sad: { icon: Frown, label: 'Sad' },
  neutral: { icon: Meh, label: 'Neutral' },
  excited: { icon: Sparkles, label: 'Excited' },
  tired: { icon: Frown, label: 'Tired' }, // Re-using Frown for simplicity
};

const weatherOptions = {
  sunny: { icon: Sun, label: 'Sunny' },
  cloudy: { icon: Cloudy, label: 'Cloudy' },
  rainy: { icon: CloudRain, label: 'Rainy' },
  stormy: { icon: Zap, label: 'Stormy' },
  snowy: { icon: Snowflake, label: 'Snowy' },
};

const formSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  content: z.string().min(1, 'Content cannot be empty.'),
  tags: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  mood: z.enum(['happy', 'sad', 'neutral', 'excited', 'tired']).optional(),
  weather: z.enum(['sunny', 'cloudy', 'rainy', 'stormy', 'snowy']).optional(),
});

const processTags = (tagsString?: string): string[] => {
  if (!tagsString) return [];
  return tagsString.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
}

export default function EditEntryPage() {
  useSyncDiaryStore();
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const entryId = Array.isArray(id) ? id[0] : id;

  const { entry, actions, entries } = useDiaryStore(state => ({
    entry: state.entries.find(e => e.id === entryId),
    actions: state.actions,
    entries: state.entries,
  }));
  
  const { toast } = useToast();
  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [isGeneratingPrompt, startPromptGeneration] = useTransition();
  const [isGeneratingImage, startImageGeneration] = useTransition();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      content: '',
      tags: '',
      imageUrl: '',
    },
  });

  useEffect(() => {
    if (entry) {
      form.reset({
        title: entry.title,
        content: entry.content,
        tags: Array.isArray(entry.tags) ? entry.tags.join(', ') : '',
        imageUrl: entry.imageUrl || '',
        mood: entry.mood,
        weather: entry.weather,
      });
    }
  }, [entry, form]);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        form.setValue('imageUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  function handleUpdateEntry(values: z.infer<typeof formSchema>) {
    if (!entry) return;

    startSaveTransition(() => {
      actions.updateEntry({
        ...entry,
        title: values.title,
        content: values.content,
        tags: processTags(values.tags),
        imageUrl: values.imageUrl,
        mood: values.mood,
        weather: values.weather,
      });
      toast({
        title: 'Entry updated!',
        description: 'Your changes have been saved.',
      });
      router.push('/diary');
    });
  }

  const handleDeleteEntry = () => {
    if (!entry) return;
    startDeleteTransition(() => {
      actions.deleteEntry(entry.id);
      toast({
        title: 'Entry deleted',
        description: 'The entry has been permanently removed.',
      });
      router.push('/diary');
    });
  };

  const getAIWritingSuggestion = () => {
    startPromptGeneration(async () => {
        const pastEntriesText = entries
            .filter(e => e.id !== entryId)
            .slice(0, 5)
            .map(e => `Title: ${e.title}\n${e.content}`)
            .join('\n---\n');
            
        const result = await getWritingPromptAction(pastEntriesText);

        if ('prompt' in result && result.prompt) {
            const currentContent = form.getValues('content');
            form.setValue('content', currentContent ? `${currentContent}\n\n${result.prompt}` : result.prompt);
            toast({
                title: 'Suggestion added!',
                description: 'A new writing suggestion has been added to your entry.',
            });
        } else if ('error' in result) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: result.error,
            });
        }
    });
  };

  const handleGenerateImage = () => {
    const title = form.getValues('title');
    if (!title) {
        toast({
            variant: 'destructive',
            title: 'Title is required',
            description: 'Please add a title to your entry before generating an image.',
        });
        return;
    }
    startImageGeneration(async () => {
        const result = await generateImageAction(title);

        if ('imageUrl' in result && result.imageUrl) {
            form.setValue('imageUrl', result.imageUrl, { shouldValidate: true });
            toast({
                title: 'Image generated!',
                description: 'A new image has been generated for your entry.',
            });
        } else if ('error' in result) {
            toast({
                variant: 'destructive',
                title: 'Image Generation Error',
                description: result.error,
            });
        }
    });
  };

  if (!entry) {
    return <div className="text-center p-8">Loading entry...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Edit Entry</CardTitle>
          <CardDescription>Refine your thoughts and memories.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleUpdateEntry)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="mood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mood</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2 flex-wrap">
                          {Object.entries(moodOptions).map(([key, { icon: Icon, label }]) => (
                            <Button
                              key={key}
                              type="button"
                              variant={field.value === key ? 'secondary' : 'outline'}
                              size="icon"
                              onClick={() => field.onChange(field.value === key ? undefined : key)}
                              className="w-14 h-14 flex-col gap-1"
                              title={label}
                            >
                              <Icon className={cn("h-6 w-6", field.value === key && "text-primary")} />
                              <span className="text-xs">{label}</span>
                            </Button>
                          ))}
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weather"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weather</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-2 flex-wrap">
                          {Object.entries(weatherOptions).map(([key, { icon: Icon, label }]) => (
                            <Button
                              key={key}
                              type="button"
                              variant={field.value === key ? 'secondary' : 'outline'}
                              size="icon"
                              onClick={() => field.onChange(field.value === key ? undefined : key)}
                              className="w-14 h-14 flex-col gap-1"
                              title={label}
                            >
                              <Icon className={cn("h-6 w-6", field.value === key && "text-primary")} />
                              <span className="text-xs">{label}</span>
                            </Button>
                          ))}
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image</FormLabel>
                     <div className="space-y-4">
                        <FormControl>
                          <div>
                            <Input
                              id="image-upload"
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                            <div className="relative group/image">
                                <label
                                htmlFor="image-upload"
                                className={cn(
                                    "cursor-pointer flex items-center justify-center w-full aspect-video border-2 border-dashed border-muted-foreground/30 rounded-md hover:bg-muted/50 transition-colors",
                                    field.value && "border-solid"
                                )}
                                >
                                {field.value ? (
                                    <div className="relative w-full h-full">
                                    <Image src={field.value} alt="Entry image" layout="fill" objectFit="contain" className="rounded-md" />
                                    </div>
                                ) : (
                                    isGeneratingImage ? (
                                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                            <Loader2 className="h-8 w-8 animate-spin" />
                                            <p>Generating your image...</p>
                                        </div>
                                    ) : (
                                        <div className="text-center text-muted-foreground">
                                            <ImageIcon className="mx-auto h-8 w-8" />
                                            <p className="text-sm mt-1">Click to upload an image</p>
                                        </div>
                                    )
                                )}
                                </label>
                                {field.value && !isGeneratingImage && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-2 right-2 h-8 w-8 bg-black/50 hover:bg-black/75 opacity-0 group-hover/image:opacity-100 transition-opacity"
                                        onClick={() => form.setValue('imageUrl', '')}
                                    >
                                        <X className="h-5 w-5 text-white" />
                                    </Button>
                                )}
                            </div>
                          </div>
                        </FormControl>
                         <div className="flex items-center gap-4">
                            <Button type="button" variant="outline" onClick={handleGenerateImage} disabled={isGeneratingImage}>
                                {isGeneratingImage ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                Generate Image
                            </Button>
                            <FormDescription>
                                Use AI to generate an image based on your entry's title.
                            </FormDescription>
                         </div>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <Textarea className="min-h-[300px]" {...field} />
                    </FormControl>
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
                      <Input placeholder="e.g., work, travel (comma-separated)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex flex-wrap gap-2 justify-between items-center">
                <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={getAIWritingSuggestion} disabled={isGeneratingPrompt}>
                        {isGeneratingPrompt ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                        Get Suggestion
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button type="button" variant="destructive" disabled={isDeleting}>
                          {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                          Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your diary entry.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={handleDeleteEntry}>Continue</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </div>
                <div className="flex gap-2">
                    <Link href="/diary" passHref>
                        <Button variant="outline">Cancel</Button>
                    </Link>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save Changes
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
