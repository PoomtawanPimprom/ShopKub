import { useEffect, useState } from "react";

type SelectedFile = File | null | undefined;

const revokePreview = (preview: string | null | undefined) => {
  if (preview) URL.revokeObjectURL(preview);
};

/** File picked in `<input id={inputId} type="file">` and its preview URL. */
function useImageInput(inputId: string, initialFile: SelectedFile) {
  const [file, setFile] = useState<SelectedFile>(initialFile);
  const [preview, setPreview] = useState<string | null | undefined>("");

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;
    revokePreview(preview);
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleRemove = () => {
    revokePreview(preview);
    setFile(null);
    setPreview("");
    const input = document.getElementById(inputId) as HTMLInputElement | null;
    if (input) input.value = "";
  };

  /** Shows the image saved in the store, dropping any picked file. */
  const showSaved = (url: string | null | undefined) => {
    setFile(null);
    setPreview(url);
  };

  return { inputId, file, preview, showSaved, handleFileChange, handleRemove };
}

export type StoreImageInput = ReturnType<typeof useImageInput>;

/**
 * State of the logo and background image inputs of the store forms.
 *
 * An input is only offered while its file is `null` and it has no preview, so
 * passing `undefined` hides the background input until `showSaved` is called.
 */
export function useStoreImages(initialBackgroundFile: SelectedFile) {
  const logo = useImageInput("image-logo", null);
  const background = useImageInput("image-background", initialBackgroundFile);

  useEffect(() => {
    return () => {
      revokePreview(logo.preview);
      revokePreview(background.preview);
    };
  }, [logo.preview, background.preview]);

  return { logo, background };
}
