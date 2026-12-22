package com.babiplay.image;

import com.babiplay.config.InvalidRequestException;
import com.babiplay.config.NotFoundException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
class ImageController {

    record UploadedImage(String url) {
    }

    private final Path directory;

    ImageController(@Value("${babiplay.upload-dir}") Path directory) throws IOException {
        this.directory = Files.createDirectories(directory.toAbsolutePath());
    }

    @PostMapping("/api/admin/images")
    @ResponseStatus(HttpStatus.CREATED)
    UploadedImage upload(@RequestParam MultipartFile file) throws IOException {
        byte[] content = file.getBytes();
        String name = UUID.randomUUID() + "." + extensionOf(content);
        Files.write(directory.resolve(name), content);
        return new UploadedImage("/api/images/" + name);
    }

    // Le motif n'accepte que les noms créés ci-dessus : impossible de sortir du dossier.
    @GetMapping("/api/images/{name:[0-9a-f-]{36}\\.(?:jpg|png|webp)}")
    ResponseEntity<Resource> get(@PathVariable String name) {
        Resource image = new FileSystemResource(directory.resolve(name));
        if (!image.exists()) {
            throw new NotFoundException("Image introuvable.");
        }
        String type = name.substring(name.lastIndexOf('.') + 1).replace("jpg", "jpeg");
        return ResponseEntity.ok()
                .contentType(new MediaType("image", type))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .body(image);
    }

    /** Se fie au contenu du fichier, pas au nom ni au type annoncés par le navigateur. */
    private static String extensionOf(byte[] b) {
        String head = new String(b, 0, Math.min(b.length, 12), StandardCharsets.ISO_8859_1);
        if (head.startsWith("\u00ff\u00d8\u00ff")) {
            return "jpg";
        }
        if (head.startsWith("\u0089PNG\r\n\u001a\n")) {
            return "png";
        }
        if (head.startsWith("RIFF") && head.endsWith("WEBP")) {
            return "webp";
        }
        throw new InvalidRequestException("Choisissez une image JPG, PNG ou WebP.");
    }
}
